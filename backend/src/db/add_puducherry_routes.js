const { query, get, run } = require('./database');

async function addPuducherryNetwork() {
  console.log('--- Initializing Puducherry (PDY) Railway Network ---');

  // 1. Stations to insert or update
  const stationsToAdd = [
    { code: 'PDY', name: 'Puducherry', city: 'Puducherry', state: 'Puducherry', platform_count: 4, lat: 11.9317, lng: 79.8297 },
    { code: 'TMV', name: 'Tindivanam', city: 'Tindivanam', state: 'Tamil Nadu', platform_count: 3, lat: 12.2346, lng: 79.6543 },
    { code: 'MLMR', name: 'Melmaruvathur', city: 'Melmaruvathur', state: 'Tamil Nadu', platform_count: 3, lat: 12.4333, lng: 79.8333 },
    { code: 'VRI', name: 'Vriddhachalam Junction', city: 'Vriddhachalam', state: 'Tamil Nadu', platform_count: 5, lat: 11.5167, lng: 79.3333 }
  ];

  for (const st of stationsToAdd) {
    const existing = await get(`SELECT code FROM stations WHERE code = ?`, [st.code]);
    if (!existing) {
      await run(`
        INSERT INTO stations (code, name, city, state, platform_count, lat, lng)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [st.code, st.name, st.city, st.state, st.platform_count, st.lat, st.lng]);
      console.log(`+ Added station: ${st.code} - ${st.name}`);
    } else {
      console.log(`  Station already exists: ${st.code}`);
    }
  }

  // 2. Trains to add
  const puducherryTrains = [
    // 16115: Chennai Egmore -> Puducherry Express
    {
      train_number: '16115',
      train_name: 'Chennai Egmore - Puducherry Express',
      train_type: 'Express',
      source_code: 'MS',
      dest_code: 'PDY',
      departure_time: '18:10',
      arrival_time: '22:15',
      duration: '4h 05m',
      running_days: 'Daily',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'MS', order: 1, arr: '18:10', dep: '18:10', dist: 0, day: 1, platform: '4' },
        { code: 'TBM', order: 2, arr: '18:38', dep: '18:40', dist: 25, day: 1, platform: '8' },
        { code: 'CGL', order: 3, arr: '19:08', dep: '19:10', dist: 56, day: 1, platform: '6' },
        { code: 'MLMR', order: 4, arr: '19:38', dep: '19:40', dist: 91, day: 1, platform: '3' },
        { code: 'TMV', order: 5, arr: '20:03', dep: '20:05', dist: 121, day: 1, platform: '3' },
        { code: 'VM', order: 6, arr: '20:50', dep: '21:00', dist: 159, day: 1, platform: '4' },
        { code: 'PDY', order: 7, arr: '22:15', dep: '22:15', dist: 196, day: 1, platform: '1' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 760 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 540 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 175 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 95 }
      ]
    },
    // 16116: Puducherry -> Chennai Egmore Express
    {
      train_number: '16116',
      train_name: 'Puducherry - Chennai Egmore Express',
      train_type: 'Express',
      source_code: 'PDY',
      dest_code: 'MS',
      departure_time: '05:35',
      arrival_time: '09:40',
      duration: '4h 05m',
      running_days: 'Daily',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'PDY', order: 1, arr: '05:35', dep: '05:35', dist: 0, day: 1, platform: '1' },
        { code: 'VM', order: 2, arr: '06:25', dep: '06:35', dist: 37, day: 1, platform: '3' },
        { code: 'TMV', order: 3, arr: '07:08', dep: '07:10', dist: 75, day: 1, platform: '2' },
        { code: 'MLMR', order: 4, arr: '07:33', dep: '07:35', dist: 105, day: 1, platform: '2' },
        { code: 'CGL', order: 5, arr: '08:18', dep: '08:20', dist: 140, day: 1, platform: '5' },
        { code: 'TBM', order: 6, arr: '08:48', dep: '08:50', dist: 171, day: 1, platform: '7' },
        { code: 'MS', order: 7, arr: '09:40', dep: '09:40', dist: 196, day: 1, platform: '5' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 760 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 540 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 175 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 95 }
      ]
    },
    // 16861: Puducherry -> Kanyakumari Weekly Express
    {
      train_number: '16861',
      train_name: 'Puducherry - Kanyakumari Express',
      train_type: 'Superfast',
      source_code: 'PDY',
      dest_code: 'CAPE',
      departure_time: '12:05',
      arrival_time: '00:15',
      duration: '12h 10m',
      running_days: 'Sun,Tue,Thu',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'PDY', order: 1, arr: '12:05', dep: '12:05', dist: 0, day: 1, platform: '1' },
        { code: 'VM', order: 2, arr: '12:55', dep: '13:00', dist: 37, day: 1, platform: '3' },
        { code: 'VRI', order: 3, arr: '13:45', dep: '13:50', dist: 92, day: 1, platform: '2' },
        { code: 'TPJ', order: 4, arr: '16:10', dep: '16:15', dist: 215, day: 1, platform: '3' },
        { code: 'DG', order: 5, arr: '17:35', dep: '17:40', dist: 310, day: 1, platform: '4' },
        { code: 'MDU', order: 6, arr: '18:50', dep: '18:55', dist: 372, day: 1, platform: '2' },
        { code: 'VPT', order: 7, arr: '19:40', dep: '19:42', dist: 415, day: 1, platform: '1' },
        { code: 'TEN', order: 8, arr: '21:50', dep: '21:55', dist: 529, day: 1, platform: '1' },
        { code: 'NCJ', order: 9, arr: '23:25', dep: '23:30', dist: 602, day: 1, platform: '2' },
        { code: 'CAPE', order: 10, arr: '00:15', dep: '00:15', dist: 618, day: 2, platform: '1' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1480 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 1040 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 390 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 210 }
      ]
    },
    // 16862: Kanyakumari -> Puducherry Weekly Express
    {
      train_number: '16862',
      train_name: 'Kanyakumari - Puducherry Express',
      train_type: 'Superfast',
      source_code: 'CAPE',
      dest_code: 'PDY',
      departure_time: '13:50',
      arrival_time: '02:00',
      duration: '12h 10m',
      running_days: 'Mon,Wed,Fri',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'CAPE', order: 1, arr: '13:50', dep: '13:50', dist: 0, day: 1, platform: '1' },
        { code: 'NCJ', order: 2, arr: '14:15', dep: '14:20', dist: 16, day: 1, platform: '2' },
        { code: 'TEN', order: 3, arr: '15:45', dep: '15:50', dist: 89, day: 1, platform: '1' },
        { code: 'VPT', order: 4, arr: '17:28', dep: '17:30', dist: 203, day: 1, platform: '1' },
        { code: 'MDU', order: 5, arr: '18:25', dep: '18:30', dist: 246, day: 1, platform: '2' },
        { code: 'DG', order: 6, arr: '19:40', dep: '19:45', dist: 308, day: 1, platform: '3' },
        { code: 'TPJ', order: 7, arr: '21:10', dep: '21:15', dist: 403, day: 1, platform: '3' },
        { code: 'VRI', order: 8, arr: '23:18', dep: '23:20', dist: 526, day: 1, platform: '2' },
        { code: 'VM', order: 9, arr: '00:30', dep: '00:35', dist: 581, day: 2, platform: '3' },
        { code: 'PDY', order: 10, arr: '02:00', dep: '02:00', dist: 618, day: 2, platform: '1' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1480 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 1040 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 390 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 210 }
      ]
    },
    // 16574: Puducherry -> KSR Bengaluru Express
    {
      train_number: '16574',
      train_name: 'Puducherry - KSR Bengaluru Express',
      train_type: 'Superfast',
      source_code: 'PDY',
      dest_code: 'SBC',
      departure_time: '22:30',
      arrival_time: '07:15',
      duration: '8h 45m',
      running_days: 'Mon,Wed,Fri,Sat',
      classes: '1A,2A,3A,SL',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'PDY', order: 1, arr: '22:30', dep: '22:30', dist: 0, day: 1, platform: '1' },
        { code: 'VM', order: 2, arr: '23:15', dep: '23:20', dist: 37, day: 1, platform: '4' },
        { code: 'TNM', order: 3, arr: '00:28', dep: '00:30', dist: 105, day: 2, platform: '1' },
        { code: 'VLR', order: 4, arr: '01:58', dep: '02:00', dist: 188, day: 2, platform: '1' },
        { code: 'KPD', order: 5, arr: '02:25', dep: '02:30', dist: 198, day: 2, platform: '3' },
        { code: 'JTJ', order: 6, arr: '03:48', dep: '03:50', dist: 283, day: 2, platform: '2' },
        { code: 'SBC', order: 7, arr: '07:15', dep: '07:15', dist: 428, day: 2, platform: '5' }
      ],
      classesList: [
        { code: '1A', name: 'First AC', total: 24, avail: 12, fare: 1950 },
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1220 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 870 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 310 }
      ]
    },
    // 16573: KSR Bengaluru -> Puducherry Express
    {
      train_number: '16573',
      train_name: 'KSR Bengaluru - Puducherry Express',
      train_type: 'Superfast',
      source_code: 'SBC',
      dest_code: 'PDY',
      departure_time: '21:00',
      arrival_time: '05:40',
      duration: '8h 40m',
      running_days: 'Tue,Thu,Sat,Sun',
      classes: '1A,2A,3A,SL',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'SBC', order: 1, arr: '21:00', dep: '21:00', dist: 0, day: 1, platform: '5' },
        { code: 'JTJ', order: 2, arr: '00:08', dep: '00:10', dist: 145, day: 2, platform: '2' },
        { code: 'KPD', order: 3, arr: '01:25', dep: '01:30', dist: 230, day: 2, platform: '3' },
        { code: 'VLR', order: 4, arr: '01:50', dep: '01:52', dist: 240, day: 2, platform: '1' },
        { code: 'TNM', order: 5, arr: '03:10', dep: '03:12', dist: 323, day: 2, platform: '1' },
        { code: 'VM', order: 6, arr: '04:35', dep: '04:40', dist: 391, day: 2, platform: '4' },
        { code: 'PDY', order: 7, arr: '05:40', dep: '05:40', dist: 428, day: 2, platform: '1' }
      ],
      classesList: [
        { code: '1A', name: 'First AC', total: 24, avail: 12, fare: 1950 },
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1220 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 870 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 310 }
      ]
    },
    // 16855: Puducherry -> Mangaluru Central Express (Via Coimbatore & Kozhikode)
    {
      train_number: '16855',
      train_name: 'Puducherry - Mangaluru Central Express',
      train_type: 'Express',
      source_code: 'PDY',
      dest_code: 'MAQ',
      departure_time: '16:45',
      arrival_time: '09:30',
      duration: '16h 45m',
      running_days: 'Thu',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'PDY', order: 1, arr: '16:45', dep: '16:45', dist: 0, day: 1, platform: '1' },
        { code: 'VM', order: 2, arr: '17:30', dep: '17:35', dist: 37, day: 1, platform: '3' },
        { code: 'VRI', order: 3, arr: '18:20', dep: '18:25', dist: 92, day: 1, platform: '2' },
        { code: 'SA', order: 4, arr: '20:30', dep: '20:35', dist: 230, day: 1, platform: '4' },
        { code: 'ED', order: 5, arr: '21:35', dep: '21:40', dist: 290, day: 1, platform: '2' },
        { code: 'TUP', order: 6, arr: '22:23', dep: '22:25', dist: 340, day: 1, platform: '1' },
        { code: 'CBE', order: 7, arr: '23:15', dep: '23:20', dist: 391, day: 1, platform: '1' },
        { code: 'PGT', order: 8, arr: '00:45', dep: '00:50', dist: 447, day: 2, platform: '2' },
        { code: 'SRR', order: 9, arr: '01:40', dep: '01:45', dist: 491, day: 2, platform: '4' },
        { code: 'TIR', order: 10, arr: '02:23', dep: '02:25', dist: 536, day: 2, platform: '1' },
        { code: 'CLT', order: 11, arr: '03:10', dep: '03:15', dist: 577, day: 2, platform: '3' },
        { code: 'CAN', order: 12, arr: '04:35', dep: '04:40', dist: 666, day: 2, platform: '1' },
        { code: 'KGQ', order: 13, arr: '06:03', dep: '06:05', dist: 752, day: 2, platform: '1' },
        { code: 'MAQ', order: 14, arr: '09:30', dep: '09:30', dist: 798, day: 2, platform: '1' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1680 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 1180 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 440 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 240 }
      ]
    },
    // 16856: Mangaluru Central -> Puducherry Express
    {
      train_number: '16856',
      train_name: 'Mangaluru Central - Puducherry Express',
      train_type: 'Express',
      source_code: 'MAQ',
      dest_code: 'PDY',
      departure_time: '16:35',
      arrival_time: '10:00',
      duration: '17h 25m',
      running_days: 'Fri',
      classes: '2A,3A,SL,2S',
      base_fare_multiplier: 1.0,
      stops: [
        { code: 'MAQ', order: 1, arr: '16:35', dep: '16:35', dist: 0, day: 1, platform: '1' },
        { code: 'KGQ', order: 2, arr: '17:18', dep: '17:20', dist: 46, day: 1, platform: '1' },
        { code: 'CAN', order: 3, arr: '18:32', dep: '18:35', dist: 132, day: 1, platform: '1' },
        { code: 'CLT', order: 4, arr: '20:05', dep: '20:10', dist: 221, day: 1, platform: '3' },
        { code: 'TIR', order: 5, arr: '20:48', dep: '20:50', dist: 262, day: 1, platform: '1' },
        { code: 'SRR', order: 6, arr: '21:55', dep: '22:00', dist: 307, day: 1, platform: '4' },
        { code: 'PGT', order: 7, arr: '23:05', dep: '23:10', dist: 351, day: 1, platform: '2' },
        { code: 'CBE', order: 8, arr: '00:50', dep: '00:55', dist: 407, day: 2, platform: '1' },
        { code: 'TUP', order: 9, arr: '01:38', dep: '01:40', dist: 458, day: 2, platform: '1' },
        { code: 'ED', order: 10, arr: '02:35', dep: '02:40', dist: 508, day: 2, platform: '2' },
        { code: 'SA', order: 11, arr: '03:42', dep: '03:45', dist: 568, day: 2, platform: '4' },
        { code: 'VRI', order: 12, arr: '05:58', dep: '06:00', dist: 706, day: 2, platform: '2' },
        { code: 'VM', order: 13, arr: '07:20', dep: '07:25', dist: 761, day: 2, platform: '3' },
        { code: 'PDY', order: 14, arr: '10:00', dep: '10:00', dist: 798, day: 2, platform: '1' }
      ],
      classesList: [
        { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1680 },
        { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 1180 },
        { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 440 },
        { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 240 }
      ]
    }
  ];

  for (const t of puducherryTrains) {
    let train = await get(`SELECT id FROM trains WHERE train_number = ?`, [t.train_number]);
    let trainId;
    if (train) {
      trainId = train.id;
      console.log(`  Updating existing train: ${t.train_number} - ${t.train_name}`);
      await run(`
        UPDATE trains 
        SET train_name = ?, train_type = ?, source_code = ?, dest_code = ?, departure_time = ?, arrival_time = ?, duration = ?, running_days = ?, classes = ?, base_fare_multiplier = ?
        WHERE id = ?
      `, [t.train_name, t.train_type, t.source_code, t.dest_code, t.departure_time, t.arrival_time, t.duration, t.running_days, t.classes, t.base_fare_multiplier, trainId]);
      // Remove old routes and classes to refresh cleanly
      await run(`DELETE FROM routes WHERE train_id = ?`, [trainId]);
      await run(`DELETE FROM train_classes WHERE train_id = ?`, [trainId]);
    } else {
      const ins = await run(`
        INSERT INTO trains (train_number, train_name, train_type, source_code, dest_code, departure_time, arrival_time, duration, running_days, classes, base_fare_multiplier)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [t.train_number, t.train_name, t.train_type, t.source_code, t.dest_code, t.departure_time, t.arrival_time, t.duration, t.running_days, t.classes, t.base_fare_multiplier]);
      trainId = ins.id;
      console.log(`+ Inserted train: ${t.train_number} - ${t.train_name} (ID: ${trainId})`);
    }

    // Insert Routes
    for (const stop of t.stops) {
      await run(`
        INSERT INTO routes (train_id, station_code, station_order, arrival_time, departure_time, distance_km, day_number, platform)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [trainId, stop.code, stop.order, stop.arr, stop.dep, stop.dist, stop.day || 1, stop.platform || '1']);
    }

    // Insert Classes
    for (const c of t.classesList) {
      await run(`
        INSERT INTO train_classes (train_id, class_code, class_name, total_seats, available_seats, base_fare)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [trainId, c.code, c.name, c.total, c.avail, c.fare]);
    }
  }

  console.log('--- Puducherry Railway Network Loaded Successfully! ---');
}

if (require.main === module) {
  addPuducherryNetwork()
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { addPuducherryNetwork };
