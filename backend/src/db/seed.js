const { get, run, query } = require('./database');
const { initDatabase } = require('./schema');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  await initDatabase();
  console.log('Seeding initial data for RailEase...');

  // Check if Admin exists
  const existingAdmin = await get(`SELECT * FROM users WHERE role = 'ADMIN'`);
  let adminId, userId;

  if (!existingAdmin) {
    const adminPass = await bcrypt.hash('admin123', 10);
    const userPass = await bcrypt.hash('user123', 10);

    const adminResult = await run(`
      INSERT INTO users (full_name, username, email, mobile, dob, gender, address, password_hash, role)
      VALUES ('System Administrator', 'admin', 'admin@railease.com', '9876543210', '1990-01-01', 'Other', 'RailEase HQ, New Delhi', ?, 'ADMIN')
    `, [adminPass]);
    adminId = adminResult.id;

    const userResult = await run(`
      INSERT INTO users (full_name, username, email, mobile, dob, gender, address, password_hash, role)
      VALUES ('Rahul Sharma', 'rahul123', 'user@railease.com', '9812345678', '1995-06-15', 'Male', 'Flat 402, Green Park, New Delhi', ?, 'USER')
    `, [userPass]);
    userId = userResult.id;

    // Seed Wallet for Rahul
    await run(`INSERT OR IGNORE INTO wallet (user_id, balance) VALUES (?, 1250.0)`, [userId]);
    await run(`
      INSERT INTO wallet_transactions (user_id, type, amount, description, pnr)
      VALUES (?, 'CREDIT', 1250.0, 'Initial Refund Credit for PNR 8492019384', '8492019384')
    `, [userId]);

    console.log('Admin and Demo user created successfully.');
  } else {
    const userRow = await get(`SELECT id FROM users WHERE username = 'rahul123'`);
    userId = userRow ? userRow.id : 2;
  }

  // Seed GST Config if not present
  const gstRow = await get(`SELECT * FROM gst_config WHERE id = 1`);
  if (!gstRow) {
    await run(`
      INSERT INTO gst_config (id, gst_percentage, service_category, effective_date, tax_category, status)
      VALUES (1, 5.0, 'Passenger Transport Rail Service', '2026-01-01', 'AC Classes Taxable (5%)', 'ACTIVE')
    `);
  }

  // Seed 20 Stations
  const stationsCount = await get(`SELECT COUNT(*) as count FROM stations`);
  if (stationsCount.count === 0) {
    const stations = [
      { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', state: 'Delhi', platform_count: 16, lat: 28.6427, lng: 77.2189 },
      { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', platform_count: 9, lat: 18.9696, lng: 72.8194 },
      { code: 'MAS', name: 'Chennai Central', city: 'Chennai', state: 'Tamil Nadu', platform_count: 12, lat: 13.0827, lng: 80.2707 },
      { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', state: 'West Bengal', platform_count: 23, lat: 22.5839, lng: 88.3426 },
      { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka', platform_count: 10, lat: 12.9781, lng: 77.5694 },
      { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', state: 'Telangana', platform_count: 10, lat: 17.4344, lng: 78.5013 },
      { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', platform_count: 12, lat: 23.0225, lng: 72.6014 },
      { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar', platform_count: 10, lat: 25.6039, lng: 85.1361 },
      { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.4537, lng: 80.3510 },
      { code: 'BCT', name: 'Bandra Terminus', city: 'Mumbai', state: 'Maharashtra', platform_count: 7, lat: 19.0625, lng: 72.8427 },
      { code: 'PUNE', name: 'Pune Junction', city: 'Pune', state: 'Maharashtra', platform_count: 6, lat: 18.5284, lng: 73.8744 },
      { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan', platform_count: 7, lat: 26.9202, lng: 75.7878 },
      { code: 'LKO', name: 'Lucknow Charbagh NR', city: 'Lucknow', state: 'Uttar Pradesh', platform_count: 9, lat: 26.8322, lng: 80.9234 },
      { code: 'GKP', name: 'Gorakhpur Junction', city: 'Gorakhpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.7606, lng: 83.3732 },
      { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh', platform_count: 9, lat: 25.3263, lng: 82.9876 },
      { code: 'MDU', name: 'Madurai Junction', city: 'Madurai', state: 'Tamil Nadu', platform_count: 8, lat: 9.9195, lng: 78.1193 },
      { code: 'TVC', name: 'Thiruvananthapuram Central', city: 'Thiruvananthapuram', state: 'Kerala', platform_count: 5, lat: 8.4875, lng: 76.9525 },
      { code: 'ERS', name: 'Ernakulam Junction', city: 'Kochi', state: 'Kerala', platform_count: 6, lat: 9.9678, lng: 76.2996 },
      { code: 'BZA', name: 'Vijayawada Junction', city: 'Vijayawada', state: 'Andhra Pradesh', platform_count: 10, lat: 16.5175, lng: 80.6200 },
      { code: 'BHP', name: 'Bhopal Junction', city: 'Bhopal', state: 'Madhya Pradesh', platform_count: 6, lat: 23.2678, lng: 77.4126 }
    ];

    for (const s of stations) {
      await run(`
        INSERT INTO stations (code, name, city, state, platform_count, lat, lng)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [s.code, s.name, s.city, s.state, s.platform_count, s.lat, s.lng]);
    }
    console.log('20 Stations seeded.');
  }

  // Seed 15 Trains
  const trainsCount = await get(`SELECT COUNT(*) as count FROM trains`);
  if (trainsCount.count === 0) {
    const trains = [
      {
        number: '12952',
        name: 'Mumbai Rajdhani Express',
        type: 'Rajdhani',
        source: 'NDLS',
        dest: 'MMCT',
        dep: '16:55',
        arr: '08:35',
        duration: '15h 40m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A',
        rating: 4.8,
        multiplier: 1.8,
        route: [
          { code: 'NDLS', order: 1, arr: '16:55', dep: '16:55', dist: 0, day: 1 },
          { code: 'CNB', order: 2, arr: '21:30', dep: '21:35', dist: 440, day: 1 },
          { code: 'BHP', order: 3, arr: '02:15', dep: '02:20', dist: 830, day: 2 },
          { code: 'MMCT', order: 4, arr: '08:35', dep: '08:35', dist: 1384, day: 2 }
        ]
      },
      {
        number: '12002',
        name: 'Bhopal Shatabdi Express',
        type: 'Shatabdi',
        source: 'NDLS',
        dest: 'BHP',
        dep: '06:00',
        arr: '14:05',
        duration: '8h 05m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: 'CC,EC',
        rating: 4.7,
        multiplier: 1.5,
        route: [
          { code: 'NDLS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1 },
          { code: 'CNB', order: 2, arr: '10:15', dep: '10:20', dist: 440, day: 1 },
          { code: 'BHP', order: 3, arr: '14:05', dep: '14:05', dist: 705, day: 1 }
        ]
      },
      {
        number: '22436',
        name: 'Vande Bharat Express (Varanasi)',
        type: 'Vande Bharat',
        source: 'NDLS',
        dest: 'BSB',
        dep: '06:00',
        arr: '14:00',
        duration: '8h 00m',
        days: 'Tue,Wed,Fri,Sat,Sun',
        classes: 'CC,EC',
        rating: 4.9,
        multiplier: 2.0,
        route: [
          { code: 'NDLS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1 },
          { code: 'CNB', order: 2, arr: '10:08', dep: '10:10', dist: 440, day: 1 },
          { code: 'BSB', order: 3, arr: '14:00', dep: '14:00', dist: 757, day: 1 }
        ]
      },
      {
        number: '12626',
        name: 'Kerala Superfast Express',
        type: 'Superfast',
        source: 'NDLS',
        dest: 'TVC',
        dep: '20:10',
        arr: '14:15',
        duration: '42h 05m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '2A,3A,3E,SL,2S',
        rating: 4.3,
        multiplier: 1.1,
        route: [
          { code: 'NDLS', order: 1, arr: '20:10', dep: '20:10', dist: 0, day: 1 },
          { code: 'BHP', order: 2, arr: '05:00', dep: '05:05', dist: 705, day: 2 },
          { code: 'SC', order: 3, arr: '18:30', dep: '18:40', dist: 1530, day: 2 },
          { code: 'SBC', order: 4, arr: '04:15', dep: '04:25', dist: 2200, day: 3 },
          { code: 'ERS', order: 5, arr: '10:30', dep: '10:35', dist: 2850, day: 3 },
          { code: 'TVC', order: 6, arr: '14:15', dep: '14:15', dist: 3060, day: 3 }
        ]
      },
      {
        number: '12260',
        name: 'Duronto Express (Sealdah)',
        type: 'Duronto',
        source: 'NDLS',
        dest: 'HWH',
        dep: '19:45',
        arr: '12:30',
        duration: '16h 45m',
        days: 'Mon,Wed,Fri,Sun',
        classes: '1A,2A,3A,3E',
        rating: 4.6,
        multiplier: 1.6,
        route: [
          { code: 'NDLS', order: 1, arr: '19:45', dep: '19:45', dist: 0, day: 1 },
          { code: 'CNB', order: 2, arr: '00:30', dep: '00:35', dist: 440, day: 2 },
          { code: 'PNBE', order: 3, arr: '06:15', dep: '06:25', dist: 1000, day: 2 },
          { code: 'HWH', order: 4, arr: '12:30', dep: '12:30', dist: 1450, day: 2 }
        ]
      },
      {
        number: '12616',
        name: 'Grand Trunk Express',
        type: 'Superfast',
        source: 'NDLS',
        dest: 'MAS',
        dep: '16:10',
        arr: '06:20',
        duration: '38h 10m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,SL,2S',
        rating: 4.4,
        multiplier: 1.2,
        route: [
          { code: 'NDLS', order: 1, arr: '16:10', dep: '16:10', dist: 0, day: 1 },
          { code: 'BHP', order: 2, arr: '00:35', dep: '00:40', dist: 705, day: 2 },
          { code: 'BZA', order: 3, arr: '16:15', dep: '16:25', dist: 1740, day: 2 },
          { code: 'MAS', order: 4, arr: '06:20', dep: '06:20', dist: 2182, day: 3 }
        ]
      },
      {
        number: '12958',
        name: 'Swarna Jayanti Rajdhani Express',
        type: 'Rajdhani',
        source: 'NDLS',
        dest: 'ADI',
        dep: '19:55',
        arr: '08:25',
        duration: '12h 30m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A',
        rating: 4.7,
        multiplier: 1.7,
        route: [
          { code: 'NDLS', order: 1, arr: '19:55', dep: '19:55', dist: 0, day: 1 },
          { code: 'JP', order: 2, arr: '00:05', dep: '00:15', dist: 308, day: 2 },
          { code: 'ADI', order: 3, arr: '08:25', dep: '08:25', dist: 934, day: 2 }
        ]
      },
      {
        number: '12650',
        name: 'Karnataka Sampark Kranti Express',
        type: 'Sampark Kranti',
        source: 'NDLS',
        dest: 'SBC',
        dep: '08:20',
        arr: '19:00',
        duration: '34h 40m',
        days: 'Mon,Tue,Thu,Sat',
        classes: '1A,2A,3A,SL',
        rating: 4.5,
        multiplier: 1.2,
        route: [
          { code: 'NDLS', order: 1, arr: '08:20', dep: '08:20', dist: 0, day: 1 },
          { code: 'BHP', order: 2, arr: '17:00', dep: '17:05', dist: 705, day: 1 },
          { code: 'SC', order: 3, arr: '07:15', dep: '07:25', dist: 1530, day: 2 },
          { code: 'SBC', order: 4, arr: '19:00', dep: '19:00', dist: 2380, day: 2 }
        ]
      },
      {
        number: '12138',
        name: 'Punjab Mail',
        type: 'Express',
        source: 'NDLS',
        dest: 'MMCT',
        dep: '05:15',
        arr: '07:35',
        duration: '26h 20m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,SL,2S',
        rating: 4.2,
        multiplier: 1.0,
        route: [
          { code: 'NDLS', order: 1, arr: '05:15', dep: '05:15', dist: 0, day: 1 },
          { code: 'JP', order: 2, arr: '10:40', dep: '10:50', dist: 308, day: 1 },
          { code: 'BHP', order: 3, arr: '18:20', dep: '18:25', dist: 705, day: 1 },
          { code: 'MMCT', order: 4, arr: '07:35', dep: '07:35', dist: 1540, day: 2 }
        ]
      },
      {
        number: '12640',
        name: 'Brindavan Express',
        type: 'Intercity',
        source: 'SBC',
        dest: 'MAS',
        dep: '15:00',
        arr: '21:10',
        duration: '6h 10m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: 'CC,2S',
        rating: 4.4,
        multiplier: 1.0,
        route: [
          { code: 'SBC', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1 },
          { code: 'MAS', order: 2, arr: '21:10', dep: '21:10', dist: 360, day: 1 }
        ]
      },
      {
        number: '12624',
        name: 'Chennai Mail (Trivandrum)',
        type: 'Mail',
        source: 'TVC',
        dest: 'MAS',
        dep: '15:00',
        arr: '07:40',
        duration: '16h 40m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,SL',
        rating: 4.5,
        multiplier: 1.1,
        route: [
          { code: 'TVC', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1 },
          { code: 'ERS', order: 2, arr: '18:40', dep: '18:45', dist: 220, day: 1 },
          { code: 'MDU', order: 3, arr: '23:30', dep: '23:35', dist: 500, day: 1 },
          { code: 'MAS', order: 4, arr: '07:40', dep: '07:40', dist: 890, day: 2 }
        ]
      },
      {
        number: '12840',
        name: 'Howrah Mail (Chennai)',
        type: 'Mail',
        source: 'MAS',
        dest: 'HWH',
        dep: '19:00',
        arr: '23:00',
        duration: '28h 00m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,SL',
        rating: 4.3,
        multiplier: 1.1,
        route: [
          { code: 'MAS', order: 1, arr: '19:00', dep: '19:00', dist: 0, day: 1 },
          { code: 'BZA', order: 2, arr: '01:50', dep: '02:00', dist: 430, day: 2 },
          { code: 'HWH', order: 3, arr: '23:00', dep: '23:00', dist: 1660, day: 2 }
        ]
      },
      {
        number: '12295',
        name: 'Sanghamitra Superfast Express',
        type: 'Superfast',
        source: 'SBC',
        dest: 'PNBE',
        dep: '09:15',
        arr: '09:20',
        duration: '48h 05m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '2A,3A,3E,SL',
        rating: 4.1,
        multiplier: 1.0,
        route: [
          { code: 'SBC', order: 1, arr: '09:15', dep: '09:15', dist: 0, day: 1 },
          { code: 'MAS', order: 2, arr: '14:30', dep: '14:40', dist: 360, day: 1 },
          { code: 'BZA', order: 3, arr: '21:10', dep: '21:20', dist: 790, day: 1 },
          { code: 'PNBE', order: 4, arr: '09:20', dep: '09:20', dist: 2680, day: 3 }
        ]
      },
      {
        number: '12925',
        name: 'Paschim Express',
        type: 'Superfast',
        source: 'MMCT',
        dest: 'NDLS',
        dep: '11:25',
        arr: '10:40',
        duration: '23h 15m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,SL,2S',
        rating: 4.3,
        multiplier: 1.1,
        route: [
          { code: 'MMCT', order: 1, arr: '11:25', dep: '11:25', dist: 0, day: 1 },
          { code: 'ADI', order: 2, arr: '18:15', dep: '18:25', dist: 490, day: 1 },
          { code: 'NDLS', order: 3, arr: '10:40', dep: '10:40', dist: 1384, day: 2 }
        ]
      },
      {
        number: '12556',
        name: 'Gorakhdham Superfast Express',
        type: 'Superfast',
        source: 'NDLS',
        dest: 'GKP',
        dep: '21:25',
        arr: '09:45',
        duration: '12h 20m',
        days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
        classes: '1A,2A,3A,3E,SL',
        rating: 4.4,
        multiplier: 1.1,
        route: [
          { code: 'NDLS', order: 1, arr: '21:25', dep: '21:25', dist: 0, day: 1 },
          { code: 'CNB', order: 2, arr: '02:55', dep: '03:00', dist: 440, day: 2 },
          { code: 'LKO', order: 3, arr: '04:50', dep: '05:00', dist: 520, day: 2 },
          { code: 'GKP', order: 4, arr: '09:45', dep: '09:45', dist: 780, day: 2 }
        ]
      }
    ];

    for (const t of trains) {
      const trainResult = await run(`
        INSERT INTO trains (train_number, train_name, train_type, source_code, dest_code, departure_time, arrival_time, duration, running_days, classes, rating, base_fare_multiplier)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [t.number, t.name, t.type, t.source, t.dest, t.dep, t.arr, t.duration, t.days, t.classes, t.rating, t.multiplier]);

      const trainId = trainResult.id;

      // Insert Routes
      for (const r of t.route) {
        await run(`
          INSERT INTO routes (train_id, station_code, station_order, arrival_time, departure_time, distance_km, day_number, platform)
          VALUES (?, ?, ?, ?, ?, ?, ?, '1')
        `, [trainId, r.code, r.order, r.arr, r.dep, r.dist, r.day]);
      }

      // Insert Train Classes & Fares
      const classMap = [
        { code: '1A', name: 'First AC', base: 2200, seats: 24, avail: 18 },
        { code: '2A', name: 'AC 2 Tier', base: 1400, seats: 54, avail: 32 },
        { code: '3A', name: 'AC 3 Tier', base: 950, seats: 112, avail: 68 },
        { code: '3E', name: 'AC Economy', base: 850, seats: 120, avail: 75 },
        { code: 'SL', name: 'Sleeper', base: 380, seats: 240, avail: 142 },
        { code: 'CC', name: 'Chair Car', base: 550, seats: 140, avail: 90 },
        { code: 'EC', name: 'Executive Chair Car', base: 1250, seats: 45, avail: 28 },
        { code: '2S', name: 'Second Sitting', base: 180, seats: 300, avail: 185 }
      ];

      const trainClasses = t.classes.split(',');
      for (const cCode of trainClasses) {
        const cInfo = classMap.find(cm => cm.code === cCode) || { code: cCode, name: cCode, base: 500, seats: 100, avail: 60 };
        const adjustedFare = Math.round(cInfo.base * t.multiplier);
        await run(`
          INSERT INTO train_classes (train_id, class_code, class_name, total_seats, available_seats, base_fare)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [trainId, cInfo.code, cInfo.name, cInfo.seats, cInfo.avail, adjustedFare]);
      }

      // Insert Train Live Tracking Data
      const firstStop = t.route[0];
      const secondStop = t.route.length > 1 ? t.route[1] : t.route[0];
      const stationObj = await get(`SELECT lat, lng FROM stations WHERE code = ?`, [firstStop.code]);
      const lat = stationObj ? stationObj.lat : 28.6427;
      const lng = stationObj ? stationObj.lng : 77.2189;

      await run(`
        INSERT OR IGNORE INTO train_tracking (train_id, train_number, current_station_code, next_station_code, current_lat, current_lng, speed_kmh, delay_minutes, status)
        VALUES (?, ?, ?, ?, ?, ?, 85, 5, 'ON_TIME')
      `, [trainId, t.number, firstStop.code, secondStop.code, lat, lng]);
    }
    console.log('15 Trains, Routes, and Classes seeded.');
  }

  // Seed sample booking for demo user
  const bookingCount = await get(`SELECT COUNT(*) as count FROM bookings`);
  if (bookingCount.count === 0 && userId) {
    const bookingResult = await run(`
      INSERT INTO bookings (pnr, booking_id, transaction_id, user_id, train_id, train_number, train_name, journey_date, from_station, to_station, quota, travel_class, passenger_count, auto_upgradation, auto_upgraded, base_fare, reservation_charge, superfast_charge, catering_charge, convenience_fee, gst_rate, gst_amount, total_fare, booking_status, payment_status, payment_method, wallet_deduction)
      VALUES ('8492019384', 'BK-948201', 'TXN-8492019384', ?, 1, '12952', 'Mumbai Rajdhani Express', '2026-08-20', 'NDLS', 'MMCT', 'General', '3A', 2, 1, 0, 1900.0, 40.0, 45.0, 200.0, 20.0, 5.0, 110.25, 2315.25, 'CONFIRMED', 'SUCCESS', 'UPI', 0.0)
    `, [userId]);

    const bookingId = bookingResult.id;

    await run(`
      INSERT INTO booking_passengers (booking_id, passenger_name, age, gender, berth_preference, allocated_berth, allocated_coach, id_proof_type, id_proof_number, status)
      VALUES (?, 'Rahul Sharma', 31, 'Male', 'Lower', 'LB 23', 'B2', 'Aadhaar', '4829-1029-3829', 'CNF')
    `, [bookingId]);

    await run(`
      INSERT INTO booking_passengers (booking_id, passenger_name, age, gender, berth_preference, allocated_berth, allocated_coach, id_proof_type, id_proof_number, status)
      VALUES (?, 'Priya Sharma', 29, 'Female', 'Upper', 'UB 26', 'B2', 'Aadhaar', '5821-3920-1928', 'CNF')
    `, [bookingId]);

    await run(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, 'Booking Confirmed!', 'Your ticket for Mumbai Rajdhani Express (PNR: 8492019384) has been booked successfully.', 'SUCCESS')
    `, [userId]);

    console.log('Sample booking seeded.');
  }

  // Ensure full Tamil Nadu, Kerala, and North Indian station & route dataset is present
  try {
    const { expandDatabase } = require('./expand_database');
    await expandDatabase();
  } catch (err) {
    console.error('Error expanding station dataset:', err);
  }

  console.log('RailEase Seeding Complete!');
};

if (require.main === module) {
  seedData()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}

module.exports = { seedData };
