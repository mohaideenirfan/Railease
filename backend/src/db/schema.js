const { run } = require('./database');
const bcrypt = require('bcryptjs');

const initDatabase = async () => {
  console.log('Initializing RailEase relational database tables...');

  // Users table
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      mobile TEXT NOT NULL,
      dob TEXT,
      gender TEXT,
      address TEXT,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'USER',
      status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Stations table
  await run(`
    CREATE TABLE IF NOT EXISTS stations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      platform_count INTEGER DEFAULT 6,
      lat REAL,
      lng REAL
    );
  `);

  // Trains table
  await run(`
    CREATE TABLE IF NOT EXISTS trains (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      train_number TEXT UNIQUE NOT NULL,
      train_name TEXT NOT NULL,
      train_type TEXT NOT NULL,
      source_code TEXT NOT NULL,
      dest_code TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time TEXT NOT NULL,
      duration TEXT NOT NULL,
      running_days TEXT NOT NULL,
      classes TEXT NOT NULL,
      rating REAL DEFAULT 4.5,
      base_fare_multiplier REAL DEFAULT 1.0,
      FOREIGN KEY (source_code) REFERENCES stations(code),
      FOREIGN KEY (dest_code) REFERENCES stations(code)
    );
  `);

  // Routes table (train intermediate stops & schedule)
  await run(`
    CREATE TABLE IF NOT EXISTS routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      train_id INTEGER NOT NULL,
      station_code TEXT NOT NULL,
      station_order INTEGER NOT NULL,
      arrival_time TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      distance_km INTEGER NOT NULL,
      day_number INTEGER DEFAULT 1,
      platform TEXT DEFAULT '1',
      FOREIGN KEY (train_id) REFERENCES trains(id),
      FOREIGN KEY (station_code) REFERENCES stations(code)
    );
  `);

  // Class Seat Capacities & Pricing table per train
  await run(`
    CREATE TABLE IF NOT EXISTS train_classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      train_id INTEGER NOT NULL,
      class_code TEXT NOT NULL,
      class_name TEXT NOT NULL,
      total_seats INTEGER NOT NULL,
      available_seats INTEGER NOT NULL,
      base_fare REAL NOT NULL,
      FOREIGN KEY (train_id) REFERENCES trains(id)
    );
  `);

  // Train Date Availability table (Dynamic live seat tracking per journey date & train)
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

  // Bookings table
  await run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pnr TEXT UNIQUE NOT NULL,
      booking_id TEXT UNIQUE NOT NULL,
      transaction_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      train_id INTEGER NOT NULL,
      train_number TEXT NOT NULL,
      train_name TEXT NOT NULL,
      journey_date TEXT NOT NULL,
      from_station TEXT NOT NULL,
      to_station TEXT NOT NULL,
      quota TEXT NOT NULL,
      travel_class TEXT NOT NULL,
      passenger_count INTEGER NOT NULL,
      auto_upgradation INTEGER DEFAULT 0,
      auto_upgraded INTEGER DEFAULT 0,
      base_fare REAL NOT NULL,
      reservation_charge REAL NOT NULL,
      superfast_charge REAL NOT NULL,
      catering_charge REAL DEFAULT 0,
      convenience_fee REAL NOT NULL,
      gst_rate REAL NOT NULL,
      gst_amount REAL NOT NULL,
      total_fare REAL NOT NULL,
      booking_status TEXT DEFAULT 'CONFIRMED',
      payment_status TEXT DEFAULT 'SUCCESS',
      payment_method TEXT NOT NULL,
      wallet_deduction REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (train_id) REFERENCES trains(id)
    );
  `);

  // Passengers table
  await run(`
    CREATE TABLE IF NOT EXISTS booking_passengers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      passenger_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      berth_preference TEXT NOT NULL,
      allocated_berth TEXT,
      allocated_coach TEXT,
      id_proof_type TEXT,
      id_proof_number TEXT,
      status TEXT DEFAULT 'CNF',
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );
  `);

  // Payments table
  await run(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id TEXT UNIQUE NOT NULL,
      booking_id INTEGER,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_ref TEXT,
      card_last4 TEXT,
      upi_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Cancellations & Refunds
  await run(`
    CREATE TABLE IF NOT EXISTS cancellations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cancellation_id TEXT UNIQUE NOT NULL,
      booking_id INTEGER NOT NULL,
      pnr TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      cancelled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      original_fare REAL NOT NULL,
      cancellation_charge REAL NOT NULL,
      gst_adjustment REAL DEFAULT 0,
      refund_amount REAL NOT NULL,
      status TEXT DEFAULT 'REFUNDED',
      FOREIGN KEY (booking_id) REFERENCES bookings(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Wallet
  await run(`
    CREATE TABLE IF NOT EXISTS wallet (
      user_id INTEGER PRIMARY KEY,
      balance REAL DEFAULT 0.0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Wallet Transactions
  await run(`
    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT NOT NULL,
      pnr TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // GST Config
  await run(`
    CREATE TABLE IF NOT EXISTS gst_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gst_percentage REAL NOT NULL DEFAULT 5.0,
      service_category TEXT NOT NULL DEFAULT 'Passenger Transport Rail',
      effective_date TEXT NOT NULL DEFAULT '2026-01-01',
      tax_category TEXT NOT NULL DEFAULT 'AC Classes Taxable',
      status TEXT DEFAULT 'ACTIVE',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Notifications
  await run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'INFO',
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Email Logs
  await run(`
    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER,
      user_id INTEGER NOT NULL,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'SENT',
      email_body TEXT
    );
  `);

  // Train Live Tracking
  await run(`
    CREATE TABLE IF NOT EXISTS train_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      train_id INTEGER UNIQUE NOT NULL,
      train_number TEXT NOT NULL,
      current_station_code TEXT NOT NULL,
      next_station_code TEXT NOT NULL,
      current_lat REAL NOT NULL,
      current_lng REAL NOT NULL,
      speed_kmh INTEGER DEFAULT 85,
      delay_minutes INTEGER DEFAULT 0,
      status TEXT DEFAULT 'ON_TIME',
      journey_start_time DATETIME,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (train_id) REFERENCES trains(id)
    );
  `);

  // Support Enquiries Table
  await run(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      email TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      subject TEXT,
      pnr TEXT,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'Open',
      admin_response TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Server-side CAPTCHA Challenges Table (short-lived, one-time-use)
  await run(`
    CREATE TABLE IF NOT EXISTS captcha_challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      question TEXT NOT NULL,
      answer INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Migration: Add journey_start_time if missing
  try {
    await run(`ALTER TABLE train_tracking ADD COLUMN journey_start_time DATETIME`);
  } catch (e) {
    // Column already exists
  }

  // Optimized Composite Indexes for High Performance Train & Route Searches
  await run(`CREATE INDEX IF NOT EXISTS idx_routes_station ON routes(station_code, station_order)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_routes_train ON routes(train_id)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_train_classes_train ON train_classes(train_id)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_trains_number ON trains(train_number)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_stations_code ON stations(code)`);

  console.log('Database tables schema initialized successfully.');
};

module.exports = { initDatabase };
