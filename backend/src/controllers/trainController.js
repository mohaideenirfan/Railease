const { query, get, run } = require('../db/database');
const { validateJourneyDate } = require('../utils/dateValidator');
const { getAvailabilityForTrainAndDate } = require('../utils/seatAvailabilityService');

const getStations = async (req, res) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT code, name, city, state, platform_count, lat, lng 
      FROM stations
    `;
    const params = [];

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      sql += ` WHERE code LIKE ? OR name LIKE ? OR city LIKE ? OR state LIKE ?`;
      params.push(q, q, q, q);
    }

    // Prioritize Tamil Nadu and Kerala stations first, then sort alphabetically
    sql += ` ORDER BY CASE WHEN state IN ('Tamil Nadu', 'Kerala') THEN 0 ELSE 1 END, name ASC`;

    const stations = await query(sql, params);
    return res.json(stations);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch stations.' });
  }
};

const getAllTrains = async (req, res) => {
  try {
    const trains = await query(`
      SELECT t.id, t.train_number, t.train_name, t.train_type, t.source_code, t.dest_code,
             t.departure_time, t.arrival_time, t.duration, t.running_days, t.classes, t.rating,
             s1.name as source_station_name, s2.name as dest_station_name
      FROM trains t
      LEFT JOIN stations s1 ON t.source_code = s1.code
      LEFT JOIN stations s2 ON t.dest_code = s2.code
      ORDER BY CASE WHEN s1.state IN ('Tamil Nadu', 'Kerala') OR s2.state IN ('Tamil Nadu', 'Kerala') THEN 0 ELSE 1 END, t.train_name ASC
    `);
    return res.json(trains);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch trains list.' });
  }
};

const searchTrains = async (req, res) => {
  try {
    const { from, to, date, travelClass, quota } = req.query;

    if (!from || !to || !from.trim() || !to.trim()) {
      return res.status(400).json({ error: 'Source and Destination stations are required.' });
    }

    const fromUpper = from.trim().toUpperCase();
    const toUpper = to.trim().toUpperCase();

    if (fromUpper === toUpper) {
      return res.status(400).json({ error: 'Source and Destination cannot be the same station.' });
    }

    // Verify both stations exist in the RailEase network
    const [sourceStation, destStation] = await Promise.all([
      get(`SELECT code, name, city, state FROM stations WHERE code = ?`, [fromUpper]),
      get(`SELECT code, name, city, state FROM stations WHERE code = ?`, [toUpper])
    ]);

    if (!sourceStation) {
      return res.status(404).json({
        error: `Station '${from}' is not recognized in the RailEase network. Please select a valid station from the suggestions.`
      });
    }

    if (!destStation) {
      return res.status(404).json({
        error: `Station '${to}' is not recognized in the RailEase network. Please select a valid station from the suggestions.`
      });
    }

    // Validate Journey Date (Enforce 12-month advance reservation window)
    if (date) {
      const dateCheck = validateJourneyDate(date);
      if (!dateCheck.valid) {
        return res.status(400).json({ error: dateCheck.error });
      }
    }

    // Determine day of the week from user's travel date
    let dayName = null;
    if (date) {
      const d = new Date(date + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayName = days[d.getDay()];
      }
    }

    // Find trains that serve both 'from' and 'to' stations in valid forward order
    const trains = await query(`
      SELECT DISTINCT t.id, t.train_number, t.train_name, t.train_type, t.source_code, t.dest_code, 
             t.running_days, t.classes, t.rating, t.base_fare_multiplier,
             r1.departure_time as from_departure_time, r1.arrival_time as from_arrival_time,
             r2.arrival_time as to_arrival_time, r2.departure_time as to_departure_time,
             r1.distance_km as from_dist, r2.distance_km as to_dist,
             r1.day_number as from_day, r2.day_number as to_day,
             t.departure_time as orig_departure_time, t.arrival_time as orig_arrival_time, t.duration as orig_duration
      FROM trains t
      JOIN routes r1 ON t.id = r1.train_id AND r1.station_code = ?
      JOIN routes r2 ON t.id = r2.train_id AND r2.station_code = ?
      WHERE r1.station_order < r2.station_order
    `, [fromUpper, toUpper]);

    const now = new Date();
    const todayDefaultStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const targetJourneyDate = (date && date.trim()) ? date.trim() : todayDefaultStr;

    // Attach station details, accurate intermediate timing, distance, and dynamic date-specific classes
    const results = await Promise.all(trains.map(async (t) => {
      const classRows = await getAvailabilityForTrainAndDate(t, targetJourneyDate);
      const journeyDist = Math.max(20, (t.to_dist || 0) - (t.from_dist || 0));
      const fromDep = t.from_departure_time || t.orig_departure_time;
      const toArr = t.to_arrival_time || t.orig_arrival_time;

      // Segment journey duration calculation
      const dayDiff = (t.to_day && t.from_day) ? Math.max(0, t.to_day - t.from_day) : 0;
      let calculatedDuration = t.orig_duration;
      try {
        const [depH, depM] = fromDep.split(':').map(Number);
        const [arrH, arrM] = toArr.split(':').map(Number);
        let totalMinutes = (dayDiff * 24 * 60) + (arrH * 60 + arrM) - (depH * 60 + depM);
        if (totalMinutes < 0) totalMinutes += 24 * 60;
        const durHours = Math.floor(totalMinutes / 60);
        const durMins = totalMinutes % 60;
        calculatedDuration = `${durHours}h ${durMins < 10 ? '0' : ''}${durMins}m`;
      } catch (e) {
        calculatedDuration = t.orig_duration;
      }

      // Check operating days logic
      let runsOnSelectedDate = true;
      if (dayName) {
        const runningDaysNorm = (t.running_days || '').toLowerCase();
        const isDaily = runningDaysNorm.includes('daily') || runningDaysNorm.split(',').length >= 7;
        runsOnSelectedDate = isDaily || runningDaysNorm.split(',').map(s => s.trim().toLowerCase()).includes(dayName.toLowerCase());
      }

      const classesWithFare = classRows.map(c => {
        let seatStatus = 'AVAILABLE';
        let statusBadge = 'AVAILABLE ' + c.available_seats;
        if (c.available_seats <= 0) {
          seatStatus = 'WL';
          statusBadge = 'WL 14';
        } else if (c.available_seats < 10) {
          seatStatus = 'RAC';
          statusBadge = 'RAC ' + c.available_seats;
        }

        // Quota fare adjustment
        let quotaMultiplier = 1.0;
        if (quota === 'Tatkal') quotaMultiplier = 1.25;
        if (quota === 'Premium Tatkal') quotaMultiplier = 1.5;

        const calculatedFare = Math.round((c.base_fare + (journeyDist * 0.4)) * quotaMultiplier);

        return {
          class_code: c.class_code,
          class_name: c.class_name,
          total_seats: c.total_seats,
          available_seats: c.available_seats,
          status: seatStatus,
          status_badge: statusBadge,
          fare: calculatedFare
        };
      });

      return {
        ...t,
        departure_time: fromDep,
        arrival_time: toArr,
        duration: calculatedDuration,
        from_station_name: sourceStation ? sourceStation.name : fromUpper,
        to_station_name: destStation ? destStation.name : toUpper,
        from_code: fromUpper,
        to_code: toUpper,
        journey_distance_km: journeyDist,
        runs_on_selected_date: runsOnSelectedDate,
        selected_day: dayName,
        running_days: t.running_days,
        available_classes: classesWithFare
      };
    }));

    // Prioritize trains running on the selected date
    results.sort((a, b) => {
      if (a.runs_on_selected_date !== b.runs_on_selected_date) {
        return a.runs_on_selected_date ? -1 : 1;
      }
      return a.departure_time.localeCompare(b.departure_time);
    });

    return res.json(results);
  } catch (err) {
    console.error('Search trains error:', err);
    return res.status(500).json({ error: 'Failed to search trains.' });
  }
};

const getTrainDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const train = await get(`SELECT * FROM trains WHERE id = ? OR train_number = ?`, [id, id]);
    if (!train) return res.status(404).json({ error: 'Train not found.' });

    const route = await query(`
      SELECT r.station_order, r.station_code, s.name as station_name, s.city, r.arrival_time, r.departure_time, r.distance_km, r.day_number, r.platform
      FROM routes r
      JOIN stations s ON r.station_code = s.code
      WHERE r.train_id = ?
      ORDER BY r.station_order ASC
    `, [train.id]);

    const now = new Date();
    const todayDefaultStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const journeyDate = (req.query.date && req.query.date.trim()) ? req.query.date.trim() : todayDefaultStr;
    const classes = await getAvailabilityForTrainAndDate(train, journeyDate);

    return res.json({ ...train, route, classes, journey_date: journeyDate });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch train details.' });
  }
};

const getTrainLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const train = await get(`SELECT * FROM trains WHERE id = ? OR train_number = ?`, [id, id]);
    if (!train) return res.status(404).json({ error: 'Train not found.' });

    const route = await query(`
      SELECT r.station_order, r.station_code, s.name as station_name, s.city, s.lat, s.lng, r.arrival_time, r.departure_time, r.distance_km
      FROM routes r
      JOIN stations s ON r.station_code = s.code
      WHERE r.train_id = ?
      ORDER BY r.station_order ASC
    `, [train.id]);

    if (!route || route.length === 0) {
      return res.status(404).json({ error: 'No route stations found for this train.' });
    }

    // Calculate segment travel durations
    const segmentDurations = [];
    for (let i = 0; i < route.length - 1; i++) {
      const dist = Math.max(10, (route[i + 1].distance_km || 0) - (route[i].distance_km || 0));
      // Average 80 km/h: duration in minutes
      const dur = Math.max(15, Math.round((dist / 80) * 60));
      segmentDurations.push(dur);
    }
    const totalTravelMin = segmentDurations.reduce((a, b) => a + b, 0);
    const stopMinutes = 3;
    const totalStopMin = (route.length - 2 > 0 ? (route.length - 2) * stopMinutes : 0);
    const totalJourneyMin = totalTravelMin + totalStopMin;

    let tracking = await get(`SELECT * FROM train_tracking WHERE train_id = ?`, [train.id]);

    let startTime;
    if (tracking && tracking.journey_start_time) {
      startTime = new Date(tracking.journey_start_time).getTime();
    } else {
      // Initialize journey starting 35% into the route for realistic continuous demonstration
      const elapsedInitial = Math.round(totalJourneyMin * 0.35);
      startTime = Date.now() - (elapsedInitial * 60 * 1000);
      const startTimeStr = new Date(startTime).toISOString();
      await run(`
        INSERT OR REPLACE INTO train_tracking (train_id, train_number, current_station_code, next_station_code, current_lat, current_lng, speed_kmh, delay_minutes, status, journey_start_time)
        VALUES (?, ?, ?, ?, ?, ?, 85, 2, 'ON_TIME', ?)
      `, [train.id, train.train_number, route[0].station_code, route[1] ? route[1].station_code : route[0].station_code, route[0].lat, route[0].lng, startTimeStr]);
      tracking = await get(`SELECT * FROM train_tracking WHERE train_id = ?`, [train.id]);
    }

    const elapsedMin = (Date.now() - startTime) / (60 * 1000);

    let currentLat = route[0].lat;
    let currentLng = route[0].lng;
    let currentStationCode = route[0].station_code;
    let nextStationCode = route.length > 1 ? route[1].station_code : route[0].station_code;
    let speedKmh = 0;
    let delayMinutes = tracking ? tracking.delay_minutes || 0 : 0;
    let status = 'ON_TIME';
    let progressPct = 0;

    if (elapsedMin < 0) {
      // Not yet departed
      status = 'SCHEDULED';
      currentLat = route[0].lat;
      currentLng = route[0].lng;
      currentStationCode = route[0].station_code;
      nextStationCode = route[1] ? route[1].station_code : route[0].station_code;
      speedKmh = 0;
      progressPct = 0;
    } else if (elapsedMin >= totalJourneyMin) {
      // Journey finished and stopped at destination
      status = 'COMPLETED';
      const last = route[route.length - 1];
      currentLat = last.lat;
      currentLng = last.lng;
      currentStationCode = last.station_code;
      nextStationCode = null;
      speedKmh = 0;
      progressPct = 100;
    } else {
      // In progress
      progressPct = Math.min(99.9, Math.max(0.1, parseFloat(((elapsedMin / totalJourneyMin) * 100).toFixed(1))));
      let accum = 0;
      for (let i = 0; i < route.length - 1; i++) {
        // Stop duration at station i (if not origin)
        const stopDur = (i === 0) ? 0 : stopMinutes;
        if (i > 0 && elapsedMin < accum + stopDur) {
          // Stopped at station i
          status = 'STOPPED';
          currentLat = route[i].lat;
          currentLng = route[i].lng;
          currentStationCode = route[i].station_code;
          nextStationCode = route[i + 1].station_code;
          speedKmh = 0;
          break;
        }
        accum += stopDur;

        const segDur = segmentDurations[i];
        if (elapsedMin < accum + segDur) {
          // Traveling between station i and station i+1
          const segElapsed = elapsedMin - accum;
          const segFraction = Math.min(1, Math.max(0, segElapsed / segDur));
          currentLat = route[i].lat + (route[i + 1].lat - route[i].lat) * segFraction;
          currentLng = route[i].lng + (route[i + 1].lng - route[i].lng) * segFraction;
          currentStationCode = route[i].station_code;
          nextStationCode = route[i + 1].station_code;
          // Deterministic speed between 75 and 105 km/h
          speedKmh = Math.round(75 + ((i + 1) * 9 + Math.floor(segFraction * 10)) % 30);
          status = 'ON_TIME';
          break;
        }
        accum += segDur;
      }
    }

    // Persist current state in DB
    await run(`
      UPDATE train_tracking 
      SET current_station_code = ?, next_station_code = ?, current_lat = ?, current_lng = ?, speed_kmh = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE train_id = ?
    `, [currentStationCode, nextStationCode || currentStationCode, currentLat, currentLng, speedKmh, status, train.id]);

    const currentStation = route.find(s => s.station_code === currentStationCode) || route[0];
    const nextStation = nextStationCode ? route.find(s => s.station_code === nextStationCode) : null;

    return res.json({
      train_id: train.id,
      train_number: train.train_number,
      train_name: train.train_name,
      tracking: {
        current_station_code: currentStationCode,
        next_station_code: nextStationCode,
        current_station_name: currentStation ? currentStation.station_name : currentStationCode,
        next_station_name: nextStation ? nextStation.station_name : null,
        current_lat: currentLat,
        current_lng: currentLng,
        speed_kmh: speedKmh,
        delay_minutes: delayMinutes,
        status,
        progress_pct: progressPct,
        elapsed_minutes: Math.round(elapsedMin),
        total_duration_minutes: totalJourneyMin,
        updated_at: new Date().toISOString()
      },
      current_station: currentStation,
      next_station: nextStation,
      current_speed_kmh: speedKmh,
      delay_minutes: delayMinutes,
      status,
      route
    });
  } catch (err) {
    console.error('Tracking error:', err);
    return res.status(500).json({ error: 'Failed to fetch live train tracking.' });
  }
};

module.exports = { getStations, getAllTrains, searchTrains, getTrainDetails, getTrainLocation };
