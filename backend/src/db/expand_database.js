const { query, get, run } = require('./database');

const stationsData = [
  // Tamil Nadu
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai', state: 'Tamil Nadu', platform_count: 12, lat: 13.0827, lng: 80.2707 },
  { code: 'MS', name: 'Chennai Egmore', city: 'Chennai', state: 'Tamil Nadu', platform_count: 11, lat: 13.0797, lng: 80.2608 },
  { code: 'CBE', name: 'Coimbatore Junction', city: 'Coimbatore', state: 'Tamil Nadu', platform_count: 6, lat: 11.0016, lng: 76.9628 },
  { code: 'MDU', name: 'Madurai Junction', city: 'Madurai', state: 'Tamil Nadu', platform_count: 8, lat: 9.9195, lng: 78.1193 },
  { code: 'TEN', name: 'Tirunelveli Junction', city: 'Tirunelveli', state: 'Tamil Nadu', platform_count: 5, lat: 8.7302, lng: 77.7081 },
  { code: 'SA', name: 'Salem Junction', city: 'Salem', state: 'Tamil Nadu', platform_count: 6, lat: 11.6643, lng: 78.1460 },
  { code: 'ED', name: 'Erode Junction', city: 'Erode', state: 'Tamil Nadu', platform_count: 5, lat: 11.3410, lng: 77.7172 },
  { code: 'TPJ', name: 'Tiruchirappalli Junction', city: 'Tiruchirappalli', state: 'Tamil Nadu', platform_count: 8, lat: 10.7905, lng: 78.6906 },
  { code: 'TJ', name: 'Thanjavur Junction', city: 'Thanjavur', state: 'Tamil Nadu', platform_count: 5, lat: 10.7870, lng: 79.1378 },
  { code: 'DG', name: 'Dindigul Junction', city: 'Dindigul', state: 'Tamil Nadu', platform_count: 4, lat: 10.3673, lng: 77.9803 },
  { code: 'VM', name: 'Villupuram Junction', city: 'Villupuram', state: 'Tamil Nadu', platform_count: 6, lat: 11.9398, lng: 79.4975 },
  { code: 'CGL', name: 'Chengalpattu Junction', city: 'Chengalpattu', state: 'Tamil Nadu', platform_count: 8, lat: 12.6939, lng: 79.9757 },
  { code: 'TBM', name: 'Tambaram', city: 'Chennai', state: 'Tamil Nadu', platform_count: 8, lat: 12.9249, lng: 80.1278 },
  { code: 'CAPE', name: 'Kanyakumari', city: 'Kanyakumari', state: 'Tamil Nadu', platform_count: 4, lat: 8.0883, lng: 77.5385 },
  { code: 'NCJ', name: 'Nagercoil Junction', city: 'Nagercoil', state: 'Tamil Nadu', platform_count: 4, lat: 8.1831, lng: 77.4332 },
  { code: 'TN', name: 'Tuticorin', city: 'Thoothukudi', state: 'Tamil Nadu', platform_count: 3, lat: 8.7642, lng: 78.1348 },
  { code: 'RMM', name: 'Rameswaram', city: 'Rameswaram', state: 'Tamil Nadu', platform_count: 4, lat: 9.2876, lng: 79.3129 },
  { code: 'JTJ', name: 'Jolarpettai Junction', city: 'Jolarpettai', state: 'Tamil Nadu', platform_count: 5, lat: 12.5694, lng: 78.5802 },

  // Kerala
  { code: 'TVC', name: 'Thiruvananthapuram Central', city: 'Thiruvananthapuram', state: 'Kerala', platform_count: 5, lat: 8.4875, lng: 76.9525 },
  { code: 'ERS', name: 'Ernakulam Junction', city: 'Kochi', state: 'Kerala', platform_count: 6, lat: 9.9678, lng: 76.2996 },
  { code: 'ERN', name: 'Ernakulam Town', city: 'Kochi', state: 'Kerala', platform_count: 3, lat: 9.9926, lng: 76.2897 },
  { code: 'KCVL', name: 'Kochuveli', city: 'Thiruvananthapuram', state: 'Kerala', platform_count: 6, lat: 8.5085, lng: 76.9037 },
  { code: 'QLN', name: 'Kollam Junction', city: 'Kollam', state: 'Kerala', platform_count: 6, lat: 8.8870, lng: 76.5956 },
  { code: 'KTYM', name: 'Kottayam', city: 'Kottayam', state: 'Kerala', platform_count: 3, lat: 9.5916, lng: 76.5222 },
  { code: 'ALLP', name: 'Alappuzha', city: 'Alappuzha', state: 'Kerala', platform_count: 3, lat: 9.4924, lng: 76.3264 },
  { code: 'TCR', name: 'Thrissur', city: 'Thrissur', state: 'Kerala', platform_count: 4, lat: 10.5160, lng: 76.2144 },
  { code: 'CLT', name: 'Kozhikode', city: 'Kozhikode', state: 'Kerala', platform_count: 4, lat: 11.2480, lng: 75.7839 },
  { code: 'CAN', name: 'Kannur', city: 'Kannur', state: 'Kerala', platform_count: 4, lat: 11.8745, lng: 75.3704 },
  { code: 'KGQ', name: 'Kasaragod', city: 'Kasaragod', state: 'Kerala', platform_count: 3, lat: 12.5102, lng: 74.9852 },
  { code: 'PGT', name: 'Palakkad Junction', city: 'Palakkad', state: 'Kerala', platform_count: 5, lat: 10.7867, lng: 76.6548 },
  { code: 'SRR', name: 'Shoranur Junction', city: 'Shoranur', state: 'Kerala', platform_count: 7, lat: 10.7610, lng: 76.2731 },
  { code: 'GUV', name: 'Guruvayur', city: 'Guruvayur', state: 'Kerala', platform_count: 3, lat: 10.5950, lng: 76.0396 },

  // South Indian Hubs
  { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka', platform_count: 10, lat: 12.9781, lng: 77.5694 },
  { code: 'MYS', name: 'Mysuru Junction', city: 'Mysuru', state: 'Karnataka', platform_count: 6, lat: 12.3160, lng: 76.6490 },
  { code: 'MAQ', name: 'Mangaluru Central', city: 'Mangaluru', state: 'Karnataka', platform_count: 4, lat: 12.8654, lng: 74.8431 },
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', state: 'Telangana', platform_count: 10, lat: 17.4344, lng: 78.5013 },
  { code: 'BZA', name: 'Vijayawada Junction', city: 'Vijayawada', state: 'Andhra Pradesh', platform_count: 10, lat: 16.5175, lng: 80.6200 },
  { code: 'VSKP', name: 'Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', platform_count: 8, lat: 17.7231, lng: 83.2906 },

  // North Indian Hubs
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', state: 'Delhi', platform_count: 16, lat: 28.6427, lng: 77.2189 },
  { code: 'NZM', name: 'Hazrat Nizamuddin', city: 'New Delhi', state: 'Delhi', platform_count: 8, lat: 28.5893, lng: 77.2528 },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', platform_count: 9, lat: 18.9696, lng: 72.8194 },
  { code: 'CSMT', name: 'Mumbai CSMT', city: 'Mumbai', state: 'Maharashtra', platform_count: 18, lat: 18.9401, lng: 72.8354 },
  { code: 'BDTS', name: 'Bandra Terminus', city: 'Mumbai', state: 'Maharashtra', platform_count: 7, lat: 19.0625, lng: 72.8427 },
  { code: 'BCT', name: 'Bandra Terminus (BCT)', city: 'Mumbai', state: 'Maharashtra', platform_count: 7, lat: 19.0625, lng: 72.8427 },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', state: 'West Bengal', platform_count: 23, lat: 22.5839, lng: 88.3426 },
  { code: 'SDAH', name: 'Sealdah Junction', city: 'Kolkata', state: 'West Bengal', platform_count: 21, lat: 22.5697, lng: 88.3712 },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh', platform_count: 9, lat: 25.3263, lng: 82.9876 },
  { code: 'LKO', name: 'Lucknow Charbagh', city: 'Lucknow', state: 'Uttar Pradesh', platform_count: 9, lat: 26.8322, lng: 80.9234 },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.4537, lng: 80.3510 },
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal', state: 'Madhya Pradesh', platform_count: 6, lat: 23.2678, lng: 77.4126 },
  { code: 'BHP', name: 'Bhopal Junction (BHP)', city: 'Bhopal', state: 'Madhya Pradesh', platform_count: 6, lat: 23.2678, lng: 77.4126 },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan', platform_count: 7, lat: 26.9202, lng: 75.7878 },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar', platform_count: 10, lat: 25.6039, lng: 85.1361 },
  { code: 'GKP', name: 'Gorakhpur Junction', city: 'Gorakhpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.7606, lng: 83.3732 },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', platform_count: 12, lat: 23.0225, lng: 72.6014 },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', state: 'Maharashtra', platform_count: 6, lat: 18.5284, lng: 73.8744 },
  { code: 'ASR', name: 'Amritsar Junction', city: 'Amritsar', state: 'Punjab', platform_count: 6, lat: 31.6340, lng: 74.8723 },
  { code: 'DDU', name: 'Pt. Deen Dayal Upadhyaya Junction', city: 'Mughalsarai', state: 'Uttar Pradesh', platform_count: 8, lat: 25.2818, lng: 83.1197 }
];

const newTrainsData = [
  {
    number: '20643',
    name: 'Coimbatore Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'MAS',
    dest: 'CBE',
    dep: '14:25',
    arr: '20:15',
    duration: '5h 50m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    route: [
      { code: 'MAS', order: 1, arr: '14:25', dep: '14:25', dist: 0, day: 1 },
      { code: 'SA', order: 2, arr: '17:48', dep: '17:50', dist: 334, day: 1 },
      { code: 'ED', order: 3, arr: '18:32', dep: '18:35', dist: 396, day: 1 },
      { code: 'CBE', order: 4, arr: '20:15', dep: '20:15', dist: 497, day: 1 }
    ]
  },
  {
    number: '12675',
    name: 'Kovai Superfast Express',
    type: 'Superfast',
    source: 'MAS',
    dest: 'CBE',
    dep: '06:10',
    arr: '14:05',
    duration: '7h 55m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    route: [
      { code: 'MAS', order: 1, arr: '06:10', dep: '06:10', dist: 0, day: 1 },
      { code: 'JTJ', order: 2, arr: '09:08', dep: '09:10', dist: 214, day: 1 },
      { code: 'SA', order: 3, arr: '10:37', dep: '10:40', dist: 334, day: 1 },
      { code: 'ED', order: 4, arr: '11:35', dep: '11:40', dist: 396, day: 1 },
      { code: 'CBE', order: 5, arr: '14:05', dep: '14:05', dist: 497, day: 1 }
    ]
  },
  {
    number: '12676',
    name: 'Kovai Superfast Express (Return)',
    type: 'Superfast',
    source: 'CBE',
    dest: 'MAS',
    dep: '15:15',
    arr: '22:50',
    duration: '7h 35m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    route: [
      { code: 'CBE', order: 1, arr: '15:15', dep: '15:15', dist: 0, day: 1 },
      { code: 'ED', order: 2, arr: '16:35', dep: '16:40', dist: 101, day: 1 },
      { code: 'SA', order: 3, arr: '17:32', dep: '17:35', dist: 163, day: 1 },
      { code: 'JTJ', order: 4, arr: '19:18', dep: '19:20', dist: 283, day: 1 },
      { code: 'MAS', order: 5, arr: '22:50', dep: '22:50', dist: 497, day: 1 }
    ]
  },
  {
    number: '12631',
    name: 'Nellai Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'TEN',
    dep: '20:10',
    arr: '06:40',
    duration: '10h 30m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: '1A,2A,3A,SL,2S',
    rating: 4.7,
    multiplier: 1.2,
    route: [
      { code: 'MS', order: 1, arr: '20:10', dep: '20:10', dist: 0, day: 1 },
      { code: 'TBM', order: 2, arr: '20:38', dep: '20:40', dist: 25, day: 1 },
      { code: 'CGL', order: 3, arr: '21:08', dep: '21:10', dist: 56, day: 1 },
      { code: 'VM', order: 4, arr: '22:28', dep: '22:30', dist: 159, day: 1 },
      { code: 'TPJ', order: 5, arr: '01:15', dep: '01:20', dist: 337, day: 2 },
      { code: 'DG', order: 6, arr: '02:32', dep: '02:35', dist: 431, day: 2 },
      { code: 'MDU', order: 7, arr: '03:35', dep: '03:40', dist: 493, day: 2 },
      { code: 'TEN', order: 8, arr: '06:40', dep: '06:40', dist: 650, day: 2 }
    ]
  },
  {
    number: '12637',
    name: 'Pandian Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'MDU',
    dep: '21:40',
    arr: '05:35',
    duration: '7h 55m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: '1A,2A,3A,3E,SL',
    rating: 4.8,
    multiplier: 1.25,
    route: [
      { code: 'MS', order: 1, arr: '21:40', dep: '21:40', dist: 0, day: 1 },
      { code: 'TBM', order: 2, arr: '22:08', dep: '22:10', dist: 25, day: 1 },
      { code: 'VM', order: 3, arr: '23:45', dep: '23:47', dist: 159, day: 1 },
      { code: 'TPJ', order: 4, arr: '02:05', dep: '02:10', dist: 337, day: 2 },
      { code: 'DG', order: 5, arr: '03:22', dep: '03:25', dist: 431, day: 2 },
      { code: 'MDU', order: 6, arr: '05:35', dep: '05:35', dist: 493, day: 2 }
    ]
  },
  {
    number: '12623',
    name: 'Chennai - Thiruvananthapuram Superfast Mail',
    type: 'Superfast',
    source: 'MAS',
    dest: 'TVC',
    dep: '19:45',
    arr: '11:45',
    duration: '16h 00m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: '1A,2A,3A,3E,SL',
    rating: 4.6,
    multiplier: 1.2,
    route: [
      { code: 'MAS', order: 1, arr: '19:45', dep: '19:45', dist: 0, day: 1 },
      { code: 'SA', order: 2, arr: '00:55', dep: '01:00', dist: 334, day: 2 },
      { code: 'ED', order: 3, arr: '01:55', dep: '02:00', dist: 396, day: 2 },
      { code: 'CBE', order: 4, arr: '03:22', dep: '03:25', dist: 497, day: 2 },
      { code: 'PGT', order: 5, arr: '04:32', dep: '04:35', dist: 552, day: 2 },
      { code: 'TCR', order: 6, arr: '05:42', dep: '05:45', dist: 627, day: 2 },
      { code: 'ERS', order: 7, arr: '06:55', dep: '07:00', dist: 701, day: 2 },
      { code: 'KTYM', order: 8, arr: '08:18', dep: '08:20', dist: 761, day: 2 },
      { code: 'QLN', order: 9, arr: '09:55', dep: '10:00', dist: 857, day: 2 },
      { code: 'TVC', order: 10, arr: '11:45', dep: '11:45', dist: 922, day: 2 }
    ]
  },
  {
    number: '16301',
    name: 'Venad Express',
    type: 'Express',
    source: 'SRR',
    dest: 'TVC',
    dep: '14:35',
    arr: '22:30',
    duration: '7h 55m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,2S',
    rating: 4.4,
    multiplier: 1.05,
    route: [
      { code: 'SRR', order: 1, arr: '14:35', dep: '14:35', dist: 0, day: 1 },
      { code: 'TCR', order: 2, arr: '15:11', dep: '15:13', dist: 33, day: 1 },
      { code: 'ERN', order: 3, arr: '16:40', dep: '16:42', dist: 104, day: 1 },
      { code: 'ERS', order: 4, arr: '17:15', dep: '17:20', dist: 107, day: 1 },
      { code: 'KTYM', order: 5, arr: '18:28', dep: '18:30', dist: 167, day: 1 },
      { code: 'QLN', order: 6, arr: '20:18', dep: '20:20', dist: 263, day: 1 },
      { code: 'TVC', order: 7, arr: '22:30', dep: '22:30', dist: 328, day: 1 }
    ]
  },
  {
    number: '20631',
    name: 'Kerala Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'KGQ',
    dest: 'TVC',
    dep: '07:00',
    arr: '15:05',
    duration: '8h 05m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.9,
    route: [
      { code: 'KGQ', order: 1, arr: '07:00', dep: '07:00', dist: 0, day: 1 },
      { code: 'CAN', order: 2, arr: '07:55', dep: '07:57', dist: 86, day: 1 },
      { code: 'CLT', order: 3, arr: '08:57', dep: '08:59', dist: 175, day: 1 },
      { code: 'SRR', order: 4, arr: '09:58', dep: '10:00', dist: 261, day: 1 },
      { code: 'TCR', order: 5, arr: '10:38', dep: '10:40', dist: 294, day: 1 },
      { code: 'ERS', order: 6, arr: '11:45', dep: '11:48', dist: 368, day: 1 },
      { code: 'ALLP', order: 7, arr: '12:38', dep: '12:40', dist: 425, day: 1 },
      { code: 'QLN', order: 8, arr: '13:50', dep: '13:52', dist: 510, day: 1 },
      { code: 'TVC', order: 9, arr: '15:05', dep: '15:05', dist: 575, day: 1 }
    ]
  },
  {
    number: '12677',
    name: 'Bengaluru - Ernakulam Superfast Intercity',
    type: 'Superfast',
    source: 'SBC',
    dest: 'ERS',
    dep: '06:10',
    arr: '16:55',
    duration: '10h 45m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,2S',
    rating: 4.5,
    multiplier: 1.15,
    route: [
      { code: 'SBC', order: 1, arr: '06:10', dep: '06:10', dist: 0, day: 1 },
      { code: 'SA', order: 2, arr: '10:02', dep: '10:05', dist: 254, day: 1 },
      { code: 'ED', order: 3, arr: '11:05', dep: '11:10', dist: 316, day: 1 },
      { code: 'CBE', order: 4, arr: '12:42', dep: '12:45', dist: 417, day: 1 },
      { code: 'PGT', order: 5, arr: '13:52', dep: '13:55', dist: 472, day: 1 },
      { code: 'TCR', order: 6, arr: '15:01', dep: '15:03', dist: 547, day: 1 },
      { code: 'ERS', order: 7, arr: '16:55', dep: '16:55', dist: 621, day: 1 }
    ]
  },
  {
    number: '12633',
    name: 'Kanyakumari Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'CAPE',
    dep: '17:20',
    arr: '05:50',
    duration: '12h 30m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    classes: '1A,2A,3A,SL,2S',
    rating: 4.6,
    multiplier: 1.2,
    route: [
      { code: 'MS', order: 1, arr: '17:20', dep: '17:20', dist: 0, day: 1 },
      { code: 'VM', order: 2, arr: '19:40', dep: '19:45', dist: 159, day: 1 },
      { code: 'TPJ', order: 3, arr: '22:10', dep: '22:15', dist: 337, day: 1 },
      { code: 'MDU', order: 4, arr: '00:50', dep: '00:55', dist: 493, day: 2 },
      { code: 'TEN', order: 5, arr: '03:15', dep: '03:20', dist: 650, day: 2 },
      { code: 'NCJ', order: 6, arr: '04:45', dep: '04:50', dist: 723, day: 2 },
      { code: 'CAPE', order: 7, arr: '05:50', dep: '05:50', dist: 739, day: 2 }
    ]
  }
];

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

async function expandDatabase() {
  console.log('Expanding stations dataset with Tamil Nadu, Kerala & North Indian hubs...');

  for (const s of stationsData) {
    const existing = await get('SELECT code FROM stations WHERE code = ?', [s.code]);
    if (!existing) {
      await run(`
        INSERT INTO stations (code, name, city, state, platform_count, lat, lng)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [s.code, s.name, s.city, s.state, s.platform_count, s.lat, s.lng]);
    } else {
      await run(`
        UPDATE stations
        SET name = ?, city = ?, state = ?, platform_count = ?, lat = ?, lng = ?
        WHERE code = ?
      `, [s.name, s.city, s.state, s.platform_count, s.lat, s.lng, s.code]);
    }
  }

  console.log('Stations dataset verified and updated.');

  console.log('Adding South Indian demo train routes...');
  for (const t of newTrainsData) {
    let train = await get('SELECT id FROM trains WHERE train_number = ?', [t.number]);
    let trainId;

    if (!train) {
      const trainResult = await run(`
        INSERT INTO trains (train_number, train_name, train_type, source_code, dest_code, departure_time, arrival_time, duration, running_days, classes, rating, base_fare_multiplier)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [t.number, t.name, t.type, t.source, t.dest, t.dep, t.arr, t.duration, t.days, t.classes, t.rating, t.multiplier]);
      trainId = trainResult.id;
    } else {
      trainId = train.id;
      await run(`
        UPDATE trains
        SET train_name = ?, train_type = ?, source_code = ?, dest_code = ?, departure_time = ?, arrival_time = ?, duration = ?, running_days = ?, classes = ?, rating = ?, base_fare_multiplier = ?
        WHERE id = ?
      `, [t.name, t.type, t.source, t.dest, t.dep, t.arr, t.duration, t.days, t.classes, t.rating, t.multiplier, trainId]);
    }

    // Insert or update routes
    await run('DELETE FROM routes WHERE train_id = ?', [trainId]);
    for (const r of t.route) {
      await run(`
        INSERT INTO routes (train_id, station_code, station_order, arrival_time, departure_time, distance_km, day_number, platform)
        VALUES (?, ?, ?, ?, ?, ?, ?, '1')
      `, [trainId, r.code, r.order, r.arr, r.dep, r.dist, r.day]);
    }

    // Insert or update train_classes
    await run('DELETE FROM train_classes WHERE train_id = ?', [trainId]);
    const trainClasses = t.classes.split(',');
    for (const cCode of trainClasses) {
      const cInfo = classMap.find(cm => cm.code === cCode) || { code: cCode, name: cCode, base: 500, seats: 100, avail: 60 };
      const adjustedFare = Math.round(cInfo.base * t.multiplier);
      await run(`
        INSERT INTO train_classes (train_id, class_code, class_name, total_seats, available_seats, base_fare)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [trainId, cInfo.code, cInfo.name, cInfo.seats, cInfo.avail, adjustedFare]);
    }

    // Live Tracking record
    const firstStop = t.route[0];
    const secondStop = t.route.length > 1 ? t.route[1] : t.route[0];
    const stationObj = await get('SELECT lat, lng FROM stations WHERE code = ?', [firstStop.code]);
    const lat = stationObj ? stationObj.lat : 13.0827;
    const lng = stationObj ? stationObj.lng : 80.2707;

    await run(`
      INSERT OR REPLACE INTO train_tracking (train_id, train_number, current_station_code, next_station_code, current_lat, current_lng, speed_kmh, delay_minutes, status)
      VALUES (?, ?, ?, ?, ?, ?, 82, 0, 'ON_TIME')
    `, [trainId, t.number, firstStop.code, secondStop.code, lat, lng]);
  }

  console.log('All South Indian & North Indian trains and stations configured successfully!');
}

if (require.main === module) {
  expandDatabase()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Error expanding database:', err);
      process.exit(1);
    });
}

module.exports = { expandDatabase };
