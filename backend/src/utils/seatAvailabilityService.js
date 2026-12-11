const { query, get, run } = require('../db/database');

let isTableInitialized = false;

/**
 * Initializes the date-specific availability table if not already created.
 */
async function initAvailabilityTable() {
  if (isTableInitialized) return;
  await run(`
    CREATE TABLE IF NOT EXISTS train_date_availability (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      train_id INTEGER NOT NULL,
      journey_date TEXT NOT NULL,
      class_code TEXT NOT NULL,
      total_seats INTEGER NOT NULL,
      available_seats INTEGER NOT NULL,
      FOREIGN KEY (train_id) REFERENCES trains(id),
      UNIQUE(train_id, journey_date, class_code)
    );
  `);
  await run(`CREATE INDEX IF NOT EXISTS idx_train_date_avail ON train_date_availability(train_id, journey_date, class_code);`);
  isTableInitialized = true;
}

/**
 * Deterministically computes realistic seat availability based on:
 * 1. Train ID and Train Number (each train has unique seat allocation & demand)
 * 2. Journey Date (advance booking curve: closer dates have fewer seats, distant dates have more)
 * 3. Day of week (higher occupancy on weekends, lower on mid-week)
 * 4. Travel Class and Total Capacity
 */
function getDeterministicAvailability(trainId, trainNumber, journeyDate, classCode, totalSeats) {
  const baseTotal = totalSeats && totalSeats > 0 ? totalSeats : 100;

  // Calculate days ahead
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  let daysAhead = 0;
  let dayOfWeek = 3; // default Wednesday
  try {
    const todayDate = new Date(`${todayStr}T00:00:00`);
    const targetDate = new Date(`${journeyDate}T00:00:00`);
    daysAhead = Math.max(0, Math.round((targetDate - todayDate) / (1000 * 60 * 60 * 24)));
    dayOfWeek = targetDate.getDay();
  } catch (e) {
    daysAhead = 0;
  }

  // Realistic advance booking curve:
  // - Same-day / tomorrow: high demand, fewer seats left (10% - 28%)
  // - 2-7 days ahead: 22% - 45%
  // - 8-25 days ahead: 38% - 62%
  // - 26-75 days ahead: 55% - 78%
  // - 76-180 days ahead: 70% - 88%
  // - 181-365 days ahead: 82% - 94%
  let baseRatio = 0.70;
  if (daysAhead === 0) {
    baseRatio = 0.16;
  } else if (daysAhead <= 2) {
    baseRatio = 0.24;
  } else if (daysAhead <= 7) {
    baseRatio = 0.36;
  } else if (daysAhead <= 20) {
    baseRatio = 0.50;
  } else if (daysAhead <= 60) {
    baseRatio = 0.66;
  } else if (daysAhead <= 150) {
    baseRatio = 0.80;
  } else {
    baseRatio = 0.88;
  }

  // Day of week modifier: Friday/Sunday trains are busier (lower availability)
  let dayMod = 0;
  if (dayOfWeek === 5 || dayOfWeek === 0) {
    dayMod = -0.07;
  } else if (dayOfWeek === 6) {
    dayMod = -0.04;
  } else if (dayOfWeek === 2 || dayOfWeek === 3) {
    dayMod = +0.05;
  }

  // Deterministic hash unique to (trainId, trainNumber, journeyDate, classCode)
  const seedString = `${trainId}#${trainNumber || ''}#${journeyDate}#${classCode}`;
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash * 37 + seedString.charCodeAt(i)) >>> 0;
  }

  // Train and class specific variance: -14% to +14%
  const variance = ((hash % 29) - 14) / 100;

  // Extra class capacity tier tuning (e.g. 1A is smaller, SL is larger)
  let classMod = 0;
  if (classCode === '1A' || classCode === 'EC') {
    classMod = -0.05;
  } else if (classCode === 'SL' || classCode === '2S') {
    classMod = +0.04;
  }

  let finalRatio = baseRatio + dayMod + variance + classMod;
  finalRatio = Math.max(0.06, Math.min(0.96, finalRatio));

  let computedSeats = Math.round(baseTotal * finalRatio);
  
  // Ensure realistic bounds: at least 2 seats and at most baseTotal - 1
  computedSeats = Math.max(2, Math.min(baseTotal - 1, computedSeats));

  return computedSeats;
}

/**
 * Returns the seat availability for all classes of a train on a specific journey date.
 * If not already in DB for this date, initializes dynamically and saves.
 */
async function getAvailabilityForTrainAndDate(train, journeyDate) {
  await initAvailabilityTable();

  const classRows = await query(
    `SELECT train_id, class_code, class_name, total_seats, available_seats, base_fare 
     FROM train_classes 
     WHERE train_id = ?`,
    [train.id]
  );

  const results = [];

  for (const c of classRows) {
    let dateRecord = await get(
      `SELECT available_seats, total_seats 
       FROM train_date_availability 
       WHERE train_id = ? AND journey_date = ? AND class_code = ?`,
      [train.id, journeyDate, c.class_code]
    );

    if (!dateRecord) {
      const totalSeats = c.total_seats || 100;
      const initialAvail = getDeterministicAvailability(
        train.id,
        train.train_number,
        journeyDate,
        c.class_code,
        totalSeats
      );

      await run(
        `INSERT OR IGNORE INTO train_date_availability (train_id, journey_date, class_code, total_seats, available_seats)
         VALUES (?, ?, ?, ?, ?)`,
        [train.id, journeyDate, c.class_code, totalSeats, initialAvail]
      );

      dateRecord = await get(
        `SELECT available_seats, total_seats 
         FROM train_date_availability 
         WHERE train_id = ? AND journey_date = ? AND class_code = ?`,
        [train.id, journeyDate, c.class_code]
      );
    }

    results.push({
      train_id: train.id,
      class_code: c.class_code,
      class_name: c.class_name,
      total_seats: dateRecord ? dateRecord.total_seats : c.total_seats,
      available_seats: dateRecord ? dateRecord.available_seats : c.available_seats,
      base_fare: c.base_fare
    });
  }

  return results;
}

/**
 * Returns availability for a single class on a specific journey date.
 */
async function getAvailabilityForSingleClass(trainId, journeyDate, classCode) {
  await initAvailabilityTable();

  const classRow = await get(
    `SELECT * FROM train_classes WHERE train_id = ? AND class_code = ?`,
    [trainId, classCode]
  );
  if (!classRow) return null;

  let dateRecord = await get(
    `SELECT available_seats, total_seats 
     FROM train_date_availability 
     WHERE train_id = ? AND journey_date = ? AND class_code = ?`,
    [trainId, journeyDate, classCode]
  );

  if (!dateRecord) {
    const train = await get(`SELECT id, train_number FROM trains WHERE id = ?`, [trainId]);
    const totalSeats = classRow.total_seats || 100;
    const initialAvail = getDeterministicAvailability(
      trainId,
      train ? train.train_number : '',
      journeyDate,
      classCode,
      totalSeats
    );

    await run(
      `INSERT OR IGNORE INTO train_date_availability (train_id, journey_date, class_code, total_seats, available_seats)
       VALUES (?, ?, ?, ?, ?)`,
      [trainId, journeyDate, classCode, totalSeats, initialAvail]
    );

    dateRecord = await get(
      `SELECT available_seats, total_seats 
       FROM train_date_availability 
       WHERE train_id = ? AND journey_date = ? AND class_code = ?`,
      [trainId, journeyDate, classCode]
    );
  }

  return {
    ...classRow,
    total_seats: dateRecord ? dateRecord.total_seats : classRow.total_seats,
    available_seats: dateRecord ? dateRecord.available_seats : classRow.available_seats
  };
}

/**
 * Atomically reserves seats for a train on a specific journey date.
 */
async function reserveSeatsForTrainAndDate(trainId, journeyDate, classCode, passengerCount) {
  await initAvailabilityTable();

  // Ensure record is initialized
  await getAvailabilityForSingleClass(trainId, journeyDate, classCode);

  const result = await run(
    `UPDATE train_date_availability 
     SET available_seats = available_seats - ? 
     WHERE train_id = ? AND journey_date = ? AND class_code = ? AND available_seats >= ?`,
    [passengerCount, trainId, journeyDate, classCode, passengerCount]
  );

  return result.changes > 0;
}

/**
 * Releases seats back to availability on booking cancellation.
 */
async function releaseSeatsForTrainAndDate(trainId, journeyDate, classCode, passengerCount) {
  await initAvailabilityTable();

  await run(
    `UPDATE train_date_availability 
     SET available_seats = available_seats + ? 
     WHERE train_id = ? AND journey_date = ? AND class_code = ?`,
    [passengerCount, trainId, journeyDate, classCode]
  );
}

module.exports = {
  initAvailabilityTable,
  getDeterministicAvailability,
  getAvailabilityForTrainAndDate,
  getAvailabilityForSingleClass,
  reserveSeatsForTrainAndDate,
  releaseSeatsForTrainAndDate
};
