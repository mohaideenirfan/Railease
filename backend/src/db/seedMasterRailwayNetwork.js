const { query, get, run } = require('./database');

const stationsData = [
  // --- Tamil Nadu Stations ---
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai', state: 'Tamil Nadu', platform_count: 12, lat: 13.0827, lng: 80.2707 },
  { code: 'MS', name: 'Chennai Egmore', city: 'Chennai', state: 'Tamil Nadu', platform_count: 11, lat: 13.0797, lng: 80.2608 },
  { code: 'TBM', name: 'Tambaram', city: 'Chennai', state: 'Tamil Nadu', platform_count: 8, lat: 12.9249, lng: 80.1278 },
  { code: 'CGL', name: 'Chengalpattu Junction', city: 'Chengalpattu', state: 'Tamil Nadu', platform_count: 8, lat: 12.6939, lng: 79.9757 },
  { code: 'KPD', name: 'Katpadi Junction', city: 'Vellore', state: 'Tamil Nadu', platform_count: 5, lat: 12.9724, lng: 79.1388 },
  { code: 'VLR', name: 'Vellore Cantonment', city: 'Vellore', state: 'Tamil Nadu', platform_count: 3, lat: 12.9165, lng: 79.1325 },
  { code: 'TNM', name: 'Tiruvannamalai', city: 'Tiruvannamalai', state: 'Tamil Nadu', platform_count: 3, lat: 12.2253, lng: 79.0747 },
  { code: 'VM', name: 'Villupuram Junction', city: 'Villupuram', state: 'Tamil Nadu', platform_count: 6, lat: 11.9398, lng: 79.4975 },
  { code: 'CUPJ', name: 'Cuddalore Port Junction', city: 'Cuddalore', state: 'Tamil Nadu', platform_count: 3, lat: 11.7480, lng: 79.7714 },
  { code: 'CDM', name: 'Chidambaram', city: 'Chidambaram', state: 'Tamil Nadu', platform_count: 3, lat: 11.3992, lng: 79.6936 },
  { code: 'MV', name: 'Mayiladuthurai Junction', city: 'Mayiladuthurai', state: 'Tamil Nadu', platform_count: 5, lat: 11.1018, lng: 79.6522 },
  { code: 'KMU', name: 'Kumbakonam', city: 'Kumbakonam', state: 'Tamil Nadu', platform_count: 4, lat: 10.9602, lng: 79.3845 },
  { code: 'TJ', name: 'Thanjavur Junction', city: 'Thanjavur', state: 'Tamil Nadu', platform_count: 5, lat: 10.7870, lng: 79.1378 },
  { code: 'TPJ', name: 'Tiruchirappalli Junction', city: 'Tiruchirappalli', state: 'Tamil Nadu', platform_count: 8, lat: 10.7905, lng: 78.6906 },
  { code: 'KRR', name: 'Karur Junction', city: 'Karur', state: 'Tamil Nadu', platform_count: 5, lat: 10.9601, lng: 78.0766 },
  { code: 'SA', name: 'Salem Junction', city: 'Salem', state: 'Tamil Nadu', platform_count: 6, lat: 11.6643, lng: 78.1460 },
  { code: 'ED', name: 'Erode Junction', city: 'Erode', state: 'Tamil Nadu', platform_count: 5, lat: 11.3410, lng: 77.7172 },
  { code: 'TUP', name: 'Tiruppur', city: 'Tiruppur', state: 'Tamil Nadu', platform_count: 4, lat: 11.1085, lng: 77.3411 },
  { code: 'CBE', name: 'Coimbatore Junction', city: 'Coimbatore', state: 'Tamil Nadu', platform_count: 6, lat: 11.0016, lng: 76.9628 },
  { code: 'POY', name: 'Pollachi Junction', city: 'Pollachi', state: 'Tamil Nadu', platform_count: 3, lat: 10.6583, lng: 77.0090 },
  { code: 'DG', name: 'Dindigul Junction', city: 'Dindigul', state: 'Tamil Nadu', platform_count: 5, lat: 10.3673, lng: 77.9803 },
  { code: 'MDU', name: 'Madurai Junction', city: 'Madurai', state: 'Tamil Nadu', platform_count: 8, lat: 9.9195, lng: 78.1193 },
  { code: 'VPT', name: 'Virudhunagar Junction', city: 'Virudhunagar', state: 'Tamil Nadu', platform_count: 4, lat: 9.5872, lng: 77.9575 },
  { code: 'SVKS', name: 'Sivakasi', city: 'Sivakasi', state: 'Tamil Nadu', platform_count: 2, lat: 9.4533, lng: 77.7973 },
  { code: 'TSI', name: 'Tenkasi Junction', city: 'Tenkasi', state: 'Tamil Nadu', platform_count: 3, lat: 8.9592, lng: 77.3150 },
  { code: 'TEN', name: 'Tirunelveli Junction', city: 'Tirunelveli', state: 'Tamil Nadu', platform_count: 5, lat: 8.7302, lng: 77.7081 },
  { code: 'TN', name: 'Tuticorin', city: 'Thoothukudi', state: 'Tamil Nadu', platform_count: 3, lat: 8.7642, lng: 78.1348 },
  { code: 'NCJ', name: 'Nagercoil Junction', city: 'Nagercoil', state: 'Tamil Nadu', platform_count: 4, lat: 8.1831, lng: 77.4332 },
  { code: 'CAPE', name: 'Kanyakumari', city: 'Kanyakumari', state: 'Tamil Nadu', platform_count: 4, lat: 8.0883, lng: 77.5385 },
  { code: 'RMM', name: 'Rameswaram', city: 'Rameswaram', state: 'Tamil Nadu', platform_count: 4, lat: 9.2876, lng: 79.3129 },
  { code: 'KKDI', name: 'Karaikkudi Junction', city: 'Karaikkudi', state: 'Tamil Nadu', platform_count: 3, lat: 10.0664, lng: 78.7733 },
  { code: 'JTJ', name: 'Jolarpettai Junction', city: 'Jolarpettai', state: 'Tamil Nadu', platform_count: 5, lat: 12.5694, lng: 78.5802 },

  // --- Kerala Stations ---
  { code: 'TVC', name: 'Thiruvananthapuram Central', city: 'Thiruvananthapuram', state: 'Kerala', platform_count: 5, lat: 8.4875, lng: 76.9525 },
  { code: 'KCVL', name: 'Kochuveli', city: 'Thiruvananthapuram', state: 'Kerala', platform_count: 6, lat: 8.5085, lng: 76.9037 },
  { code: 'QLN', name: 'Kollam Junction', city: 'Kollam', state: 'Kerala', platform_count: 6, lat: 8.8870, lng: 76.5956 },
  { code: 'KYJ', name: 'Kayamkulam Junction', city: 'Kayamkulam', state: 'Kerala', platform_count: 4, lat: 9.1726, lng: 76.5011 },
  { code: 'ALLP', name: 'Alappuzha', city: 'Alappuzha', state: 'Kerala', platform_count: 3, lat: 9.4924, lng: 76.3264 },
  { code: 'KTYM', name: 'Kottayam', city: 'Kottayam', state: 'Kerala', platform_count: 3, lat: 9.5916, lng: 76.5222 },
  { code: 'ERS', name: 'Ernakulam Junction', city: 'Kochi', state: 'Kerala', platform_count: 6, lat: 9.9678, lng: 76.2996 },
  { code: 'ERN', name: 'Ernakulam Town', city: 'Kochi', state: 'Kerala', platform_count: 3, lat: 9.9926, lng: 76.2897 },
  { code: 'AWY', name: 'Aluva', city: 'Aluva', state: 'Kerala', platform_count: 3, lat: 10.1082, lng: 76.3533 },
  { code: 'TCR', name: 'Thrissur', city: 'Thrissur', state: 'Kerala', platform_count: 4, lat: 10.5160, lng: 76.2144 },
  { code: 'PGT', name: 'Palakkad Junction', city: 'Palakkad', state: 'Kerala', platform_count: 5, lat: 10.7867, lng: 76.6548 },
  { code: 'SRR', name: 'Shoranur Junction', city: 'Shoranur', state: 'Kerala', platform_count: 7, lat: 10.7610, lng: 76.2731 },
  { code: 'TIR', name: 'Tirur', city: 'Tirur', state: 'Kerala', platform_count: 3, lat: 10.9142, lng: 75.9224 },
  { code: 'CLT', name: 'Kozhikode', city: 'Kozhikode', state: 'Kerala', platform_count: 4, lat: 11.2480, lng: 75.7839 },
  { code: 'TLY', name: 'Thalassery', city: 'Thalassery', state: 'Kerala', platform_count: 3, lat: 11.7491, lng: 75.4929 },
  { code: 'CAN', name: 'Kannur', city: 'Kannur', state: 'Kerala', platform_count: 4, lat: 11.8745, lng: 75.3704 },
  { code: 'KGQ', name: 'Kasaragod', city: 'Kasaragod', state: 'Kerala', platform_count: 3, lat: 12.5102, lng: 74.9852 },
  { code: 'MAQ', name: 'Mangaluru Central', city: 'Mangaluru', state: 'Karnataka', platform_count: 4, lat: 12.8654, lng: 74.8431 },
  { code: 'GUV', name: 'Guruvayur', city: 'Guruvayur', state: 'Kerala', platform_count: 3, lat: 10.5950, lng: 76.0396 },

  // --- Major South & Interstate Hubs ---
  { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka', platform_count: 10, lat: 12.9781, lng: 77.5694 },
  { code: 'MYS', name: 'Mysuru Junction', city: 'Mysuru', state: 'Karnataka', platform_count: 6, lat: 12.3160, lng: 76.6490 },
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', state: 'Telangana', platform_count: 10, lat: 17.4344, lng: 78.5013 },
  { code: 'BZA', name: 'Vijayawada Junction', city: 'Vijayawada', state: 'Andhra Pradesh', platform_count: 10, lat: 16.5175, lng: 80.6200 },
  { code: 'VSKP', name: 'Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', platform_count: 8, lat: 17.7231, lng: 83.2906 },

  // --- Major North Indian Stations ---
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', state: 'Delhi', platform_count: 16, lat: 28.6427, lng: 77.2189 },
  { code: 'NZM', name: 'Hazrat Nizamuddin', city: 'New Delhi', state: 'Delhi', platform_count: 8, lat: 28.5893, lng: 77.2528 },
  { code: 'DLI', name: 'Old Delhi Junction', city: 'New Delhi', state: 'Delhi', platform_count: 16, lat: 28.6619, lng: 77.2280 },
  { code: 'ANVT', name: 'Anand Vihar Terminal', city: 'New Delhi', state: 'Delhi', platform_count: 7, lat: 28.6502, lng: 77.3152 },
  { code: 'AGC', name: 'Agra Cantt', city: 'Agra', state: 'Uttar Pradesh', platform_count: 6, lat: 27.1592, lng: 77.9904 },
  { code: 'MTJ', name: 'Mathura Junction', city: 'Mathura', state: 'Uttar Pradesh', platform_count: 10, lat: 27.4924, lng: 77.6737 },
  { code: 'GWL', name: 'Gwalior Junction', city: 'Gwalior', state: 'Madhya Pradesh', platform_count: 5, lat: 26.2163, lng: 78.1884 },
  { code: 'VGLJ', name: 'VGL Jhansi Junction', city: 'Jhansi', state: 'Uttar Pradesh', platform_count: 8, lat: 25.4484, lng: 78.5685 },
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal', state: 'Madhya Pradesh', platform_count: 6, lat: 23.2678, lng: 77.4126 },
  { code: 'BHP', name: 'Bhopal Junction (BHP)', city: 'Bhopal', state: 'Madhya Pradesh', platform_count: 6, lat: 23.2678, lng: 77.4126 },
  { code: 'ET', name: 'Itarsi Junction', city: 'Itarsi', state: 'Madhya Pradesh', platform_count: 7, lat: 22.6133, lng: 77.7621 },
  { code: 'NGP', name: 'Nagpur Junction', city: 'Nagpur', state: 'Maharashtra', platform_count: 8, lat: 21.1524, lng: 79.0888 },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan', platform_count: 7, lat: 26.9202, lng: 75.7878 },
  { code: 'CDG', name: 'Chandigarh', city: 'Chandigarh', state: 'Punjab', platform_count: 6, lat: 30.7046, lng: 76.8188 },
  { code: 'ASR', name: 'Amritsar Junction', city: 'Amritsar', state: 'Punjab', platform_count: 6, lat: 31.6340, lng: 74.8723 },
  { code: 'LDH', name: 'Ludhiana Junction', city: 'Ludhiana', state: 'Punjab', platform_count: 7, lat: 30.9010, lng: 75.8573 },
  { code: 'JAT', name: 'Jammu Tawi', city: 'Jammu', state: 'Jammu and Kashmir', platform_count: 5, lat: 32.7060, lng: 74.8798 },
  { code: 'SVDK', name: 'Shri Mata Vaishno Devi Katra', city: 'Katra', state: 'Jammu and Kashmir', platform_count: 4, lat: 32.9912, lng: 74.9317 },
  { code: 'LKO', name: 'Lucknow Charbagh', city: 'Lucknow', state: 'Uttar Pradesh', platform_count: 9, lat: 26.8322, lng: 80.9234 },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh', platform_count: 9, lat: 25.3263, lng: 82.9876 },
  { code: 'PRYJ', name: 'Prayagraj Junction', city: 'Prayagraj', state: 'Uttar Pradesh', platform_count: 10, lat: 25.4447, lng: 81.8347 },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.4537, lng: 80.3510 },
  { code: 'GKP', name: 'Gorakhpur Junction', city: 'Gorakhpur', state: 'Uttar Pradesh', platform_count: 10, lat: 26.7606, lng: 83.3732 },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar', platform_count: 10, lat: 25.6039, lng: 85.1361 },
  { code: 'GAYA', name: 'Gaya Junction', city: 'Gaya', state: 'Bihar', platform_count: 9, lat: 24.7955, lng: 85.0002 },
  { code: 'RNC', name: 'Ranchi Junction', city: 'Ranchi', state: 'Jharkhand', platform_count: 6, lat: 23.3516, lng: 85.3340 },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', state: 'West Bengal', platform_count: 23, lat: 22.5839, lng: 88.3426 },
  { code: 'SDAH', name: 'Sealdah Junction', city: 'Kolkata', state: 'West Bengal', platform_count: 21, lat: 22.5697, lng: 88.3712 },
  { code: 'DDN', name: 'Dehradun', city: 'Dehradun', state: 'Uttarakhand', platform_count: 5, lat: 30.3165, lng: 78.0322 },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', platform_count: 9, lat: 18.9696, lng: 72.8194 },
  { code: 'CSMT', name: 'Mumbai CSMT', city: 'Mumbai', state: 'Maharashtra', platform_count: 18, lat: 18.9401, lng: 72.8354 },
  { code: 'BDTS', name: 'Bandra Terminus', city: 'Mumbai', state: 'Maharashtra', platform_count: 7, lat: 19.0625, lng: 72.8427 },
  { code: 'BCT', name: 'Bandra Terminus (BCT)', city: 'Mumbai', state: 'Maharashtra', platform_count: 7, lat: 19.0625, lng: 72.8427 },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', state: 'Maharashtra', platform_count: 6, lat: 18.5284, lng: 73.8744 },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', platform_count: 12, lat: 23.0225, lng: 72.6014 },
  { code: 'DDU', name: 'Pt. Deen Dayal Upadhyaya Junction', city: 'Mughalsarai', state: 'Uttar Pradesh', platform_count: 8, lat: 25.2818, lng: 83.1197 },
  { code: 'PDY', name: 'Puducherry', city: 'Puducherry', state: 'Puducherry', platform_count: 4, lat: 11.9317, lng: 79.8297 },
  { code: 'TMV', name: 'Tindivanam', city: 'Tindivanam', state: 'Tamil Nadu', platform_count: 3, lat: 12.2346, lng: 79.6543 },
  { code: 'MLMR', name: 'Melmaruvathur', city: 'Melmaruvathur', state: 'Tamil Nadu', platform_count: 3, lat: 12.4333, lng: 79.8333 },
  { code: 'VRI', name: 'Vriddhachalam Junction', city: 'Vriddhachalam', state: 'Tamil Nadu', platform_count: 5, lat: 11.5167, lng: 79.3333 }
];

// Helper to generate classes
const standardAC_SL = [
  { code: '1A', name: 'First AC', total: 24, avail: 12, fare: 2650 },
  { code: '2A', name: 'AC 2 Tier', total: 54, avail: 28, fare: 1680 },
  { code: '3A', name: 'AC 3 Tier', total: 128, avail: 64, fare: 1120 },
  { code: 'SL', name: 'Sleeper', total: 320, avail: 140, fare: 420 },
  { code: '2S', name: 'Second Sitting', total: 240, avail: 110, fare: 210 }
];

const chairCar_EC = [
  { code: 'EC', name: 'Executive Chair Car', total: 52, avail: 22, fare: 2150 },
  { code: 'CC', name: 'AC Chair Car', total: 478, avail: 185, fare: 1180 }
];

const intercity_CC_2S = [
  { code: 'CC', name: 'AC Chair Car', total: 156, avail: 74, fare: 650 },
  { code: '2S', name: 'Second Sitting', total: 480, avail: 210, fare: 180 }
];

const superfastStandard = [
  { code: '2A', name: 'AC 2 Tier', total: 48, avail: 24, fare: 1540 },
  { code: '3A', name: 'AC 3 Tier', total: 192, avail: 88, fare: 1040 },
  { code: '3E', name: 'AC Economy', total: 144, avail: 65, fare: 950 },
  { code: 'SL', name: 'Sleeper', total: 360, avail: 145, fare: 390 }
];

const rajdhaniClasses = [
  { code: '1A', name: 'First AC', total: 24, avail: 8, fare: 3850 },
  { code: '2A', name: 'AC 2 Tier', total: 108, avail: 42, fare: 2750 },
  { code: '3A', name: 'AC 3 Tier', total: 320, avail: 120, fare: 1950 }
];

const trainsDataset = [
  // =========================================================================
  // 1. CHENNAI - COIMBATORE CORRIDOR (UP & DOWN)
  // =========================================================================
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
    classes_data: chairCar_EC,
    route: [
      { code: 'MAS', order: 1, arr: '14:25', dep: '14:25', dist: 0, day: 1, platform: '2A' },
      { code: 'KPD', order: 2, arr: '15:58', dep: '16:00', dist: 130, day: 1, platform: '1' },
      { code: 'SA', order: 3, arr: '17:48', dep: '17:50', dist: 334, day: 1, platform: '4' },
      { code: 'ED', order: 4, arr: '18:32', dep: '18:35', dist: 396, day: 1, platform: '2' },
      { code: 'TUP', order: 5, arr: '19:13', dep: '19:15', dist: 446, day: 1, platform: '1' },
      { code: 'CBE', order: 6, arr: '20:15', dep: '20:15', dist: 497, day: 1, platform: '1' }
    ]
  },
  {
    number: '20644',
    name: 'Chennai Central Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'CBE',
    dest: 'MAS',
    dep: '06:00',
    arr: '11:50',
    duration: '5h 50m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'CBE', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '1' },
      { code: 'TUP', order: 2, arr: '06:38', dep: '06:40', dist: 51, day: 1, platform: '2' },
      { code: 'ED', order: 3, arr: '07:22', dep: '07:25', dist: 101, day: 1, platform: '1' },
      { code: 'SA', order: 4, arr: '08:08', dep: '08:10', dist: 163, day: 1, platform: '3' },
      { code: 'KPD', order: 5, arr: '09:58', dep: '10:00', dist: 367, day: 1, platform: '2' },
      { code: 'MAS', order: 6, arr: '11:50', dep: '11:50', dist: 497, day: 1, platform: '2A' }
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
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'MAS', order: 1, arr: '06:10', dep: '06:10', dist: 0, day: 1, platform: '10' },
      { code: 'KPD', order: 2, arr: '07:53', dep: '07:55', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '09:08', dep: '09:10', dist: 214, day: 1, platform: '3' },
      { code: 'SA', order: 4, arr: '10:37', dep: '10:40', dist: 334, day: 1, platform: '4' },
      { code: 'ED', order: 5, arr: '11:35', dep: '11:40', dist: 396, day: 1, platform: '2' },
      { code: 'TUP', order: 6, arr: '12:28', dep: '12:30', dist: 446, day: 1, platform: '1' },
      { code: 'CBE', order: 7, arr: '14:05', dep: '14:05', dist: 497, day: 1, platform: '3' }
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
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'CBE', order: 1, arr: '15:15', dep: '15:15', dist: 0, day: 1, platform: '3' },
      { code: 'TUP', order: 2, arr: '15:58', dep: '16:00', dist: 51, day: 1, platform: '2' },
      { code: 'ED', order: 3, arr: '16:45', dep: '16:50', dist: 101, day: 1, platform: '1' },
      { code: 'SA', order: 4, arr: '17:42', dep: '17:45', dist: 163, day: 1, platform: '3' },
      { code: 'JTJ', order: 5, arr: '19:28', dep: '19:30', dist: 283, day: 1, platform: '2' },
      { code: 'KPD', order: 6, arr: '20:33', dep: '20:35', dist: 367, day: 1, platform: '2' },
      { code: 'MAS', order: 7, arr: '22:50', dep: '22:50', dist: 497, day: 1, platform: '8' }
    ]
  },
  {
    number: '12679',
    name: 'Coimbatore Intercity Express',
    type: 'Intercity',
    source: 'MAS',
    dest: 'CBE',
    dep: '14:30',
    arr: '22:15',
    duration: '7h 45m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'MAS', order: 1, arr: '14:30', dep: '14:30', dist: 0, day: 1, platform: '8' },
      { code: 'KPD', order: 2, arr: '16:13', dep: '16:15', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '17:28', dep: '17:30', dist: 214, day: 1, platform: '3' },
      { code: 'SA', order: 4, arr: '19:02', dep: '19:05', dist: 334, day: 1, platform: '4' },
      { code: 'ED', order: 5, arr: '20:00', dep: '20:05', dist: 396, day: 1, platform: '2' },
      { code: 'TUP', order: 6, arr: '20:53', dep: '20:55', dist: 446, day: 1, platform: '1' },
      { code: 'CBE', order: 7, arr: '22:15', dep: '22:15', dist: 497, day: 1, platform: '2' }
    ]
  },
  {
    number: '12680',
    name: 'Chennai Central Intercity Express',
    type: 'Intercity',
    source: 'CBE',
    dest: 'MAS',
    dep: '06:20',
    arr: '13:50',
    duration: '7h 30m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'CBE', order: 1, arr: '06:20', dep: '06:20', dist: 0, day: 1, platform: '2' },
      { code: 'TUP', order: 2, arr: '07:03', dep: '07:05', dist: 51, day: 1, platform: '2' },
      { code: 'ED', order: 3, arr: '07:50', dep: '07:55', dist: 101, day: 1, platform: '1' },
      { code: 'SA', order: 4, arr: '08:47', dep: '08:50', dist: 163, day: 1, platform: '3' },
      { code: 'JTJ', order: 5, arr: '10:33', dep: '10:35', dist: 283, day: 1, platform: '2' },
      { code: 'KPD', order: 6, arr: '11:43', dep: '11:45', dist: 367, day: 1, platform: '2' },
      { code: 'MAS', order: 7, arr: '13:50', dep: '13:50', dist: 497, day: 1, platform: '7' }
    ]
  },
  {
    number: '12673',
    name: 'Cheran Superfast Express',
    type: 'Superfast',
    source: 'MAS',
    dest: 'CBE',
    dep: '22:00',
    arr: '06:00',
    duration: '8h 00m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '22:00', dep: '22:00', dist: 0, day: 1, platform: '9' },
      { code: 'KPD', order: 2, arr: '23:43', dep: '23:45', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '00:58', dep: '01:00', dist: 214, day: 2, platform: '3' },
      { code: 'SA', order: 4, arr: '02:32', dep: '02:35', dist: 334, day: 2, platform: '4' },
      { code: 'ED', order: 5, arr: '03:30', dep: '03:35', dist: 396, day: 2, platform: '2' },
      { code: 'TUP', order: 6, arr: '04:23', dep: '04:25', dist: 446, day: 2, platform: '1' },
      { code: 'CBE', order: 7, arr: '06:00', dep: '06:00', dist: 497, day: 2, platform: '4' }
    ]
  },
  {
    number: '12674',
    name: 'Cheran Superfast Express (Return)',
    type: 'Superfast',
    source: 'CBE',
    dest: 'MAS',
    dep: '22:50',
    arr: '07:00',
    duration: '8h 10m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'CBE', order: 1, arr: '22:50', dep: '22:50', dist: 0, day: 1, platform: '4' },
      { code: 'TUP', order: 2, arr: '23:33', dep: '23:35', dist: 51, day: 1, platform: '2' },
      { code: 'ED', order: 3, arr: '00:20', dep: '00:25', dist: 101, day: 2, platform: '1' },
      { code: 'SA', order: 4, arr: '01:17', dep: '01:20', dist: 163, day: 2, platform: '3' },
      { code: 'JTJ', order: 5, arr: '03:08', dep: '03:10', dist: 283, day: 2, platform: '2' },
      { code: 'KPD', order: 6, arr: '04:18', dep: '04:20', dist: 367, day: 2, platform: '2' },
      { code: 'MAS', order: 7, arr: '07:00', dep: '07:00', dist: 497, day: 2, platform: '5' }
    ]
  },
  {
    number: '12007',
    name: 'Chennai - Mysuru Shatabdi Express',
    type: 'Shatabdi',
    source: 'MAS',
    dest: 'MYS',
    dep: '06:00',
    arr: '13:00',
    duration: '7h 00m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'MAS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '2' },
      { code: 'KPD', order: 2, arr: '07:28', dep: '07:30', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '08:33', dep: '08:35', dist: 214, day: 1, platform: '3' },
      { code: 'SBC', order: 4, arr: '10:45', dep: '10:50', dist: 359, day: 1, platform: '7' },
      { code: 'MYS', order: 5, arr: '13:00', dep: '13:00', dist: 497, day: 1, platform: '1' }
    ]
  },
  {
    number: '12008',
    name: 'Mysuru - Chennai Shatabdi Express',
    type: 'Shatabdi',
    source: 'MYS',
    dest: 'MAS',
    dep: '14:15',
    arr: '21:30',
    duration: '7h 15m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'MYS', order: 1, arr: '14:15', dep: '14:15', dist: 0, day: 1, platform: '1' },
      { code: 'SBC', order: 2, arr: '16:15', dep: '16:20', dist: 138, day: 1, platform: '7' },
      { code: 'JTJ', order: 3, arr: '18:28', dep: '18:30', dist: 283, day: 1, platform: '2' },
      { code: 'KPD', order: 4, arr: '19:33', dep: '19:35', dist: 367, day: 1, platform: '2' },
      { code: 'MAS', order: 5, arr: '21:30', dep: '21:30', dist: 497, day: 1, platform: '2' }
    ]
  },
  {
    number: '22153',
    name: 'Chennai Egmore - Salem Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'SA',
    dep: '23:55',
    arr: '06:10',
    duration: '6h 15m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.6,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '23:55', dep: '23:55', dist: 0, day: 1, platform: '8' },
      { code: 'TBM', order: 2, arr: '00:23', dep: '00:25', dist: 25, day: 2, platform: '8' },
      { code: 'CGL', order: 3, arr: '00:53', dep: '00:55', dist: 56, day: 2, platform: '6' },
      { code: 'VM', order: 4, arr: '02:30', dep: '02:35', dist: 159, day: 2, platform: '3' },
      { code: 'SA', order: 5, arr: '06:10', dep: '06:10', dist: 349, day: 2, platform: '1' }
    ]
  },
  {
    number: '22154',
    name: 'Salem - Chennai Egmore Superfast Express',
    type: 'Superfast',
    source: 'SA',
    dest: 'MS',
    dep: '21:30',
    arr: '03:45',
    duration: '6h 15m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.6,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'SA', order: 1, arr: '21:30', dep: '21:30', dist: 0, day: 1, platform: '1' },
      { code: 'VM', order: 2, arr: '01:05', dep: '01:10', dist: 190, day: 2, platform: '2' },
      { code: 'CGL', order: 3, arr: '02:43', dep: '02:45', dist: 293, day: 2, platform: '5' },
      { code: 'TBM', order: 4, arr: '03:13', dep: '03:15', dist: 324, day: 2, platform: '7' },
      { code: 'MS', order: 5, arr: '03:45', dep: '03:45', dist: 349, day: 2, platform: '8' }
    ]
  },

  // =========================================================================
  // 2. CHENNAI - MADURAI - TIRUNELVELI - KANNIYAKUMARI (UP & DOWN)
  // =========================================================================
  {
    number: '22671',
    name: 'Chennai - Madurai Tejas Express',
    type: 'Tejas',
    source: 'MS',
    dest: 'MDU',
    dep: '06:00',
    arr: '12:15',
    duration: '6h 15m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'MS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '7' },
      { code: 'TBM', order: 2, arr: '06:25', dep: '06:27', dist: 25, day: 1, platform: '8' },
      { code: 'TPJ', order: 3, arr: '09:55', dep: '10:00', dist: 336, day: 1, platform: '1' },
      { code: 'DG', order: 4, arr: '11:03', dep: '11:05', dist: 431, day: 1, platform: '2' },
      { code: 'MDU', order: 5, arr: '12:15', dep: '12:15', dist: 493, day: 1, platform: '1' }
    ]
  },
  {
    number: '22672',
    name: 'Madurai - Chennai Tejas Express',
    type: 'Tejas',
    source: 'MDU',
    dest: 'MS',
    dep: '15:00',
    arr: '21:15',
    duration: '6h 15m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'MDU', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1, platform: '1' },
      { code: 'DG', order: 2, arr: '15:45', dep: '15:47', dist: 62, day: 1, platform: '3' },
      { code: 'TPJ', order: 3, arr: '16:55', dep: '17:00', dist: 157, day: 1, platform: '3' },
      { code: 'TBM', order: 4, arr: '20:38', dep: '20:40', dist: 468, day: 1, platform: '7' },
      { code: 'MS', order: 5, arr: '21:15', dep: '21:15', dist: 493, day: 1, platform: '7' }
    ]
  },
  {
    number: '20665',
    name: 'Chennai - Tirunelveli Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'MS',
    dest: 'TEN',
    dep: '14:50',
    arr: '22:40',
    duration: '7h 50m',
    days: 'Mon,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'MS', order: 1, arr: '14:50', dep: '14:50', dist: 0, day: 1, platform: '9' },
      { code: 'TBM', order: 2, arr: '15:13', dep: '15:15', dist: 25, day: 1, platform: '8' },
      { code: 'VM', order: 3, arr: '16:38', dep: '16:40', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 4, arr: '18:40', dep: '18:45', dist: 336, day: 1, platform: '2' },
      { code: 'DG', order: 5, arr: '19:46', dep: '19:48', dist: 431, day: 1, platform: '2' },
      { code: 'MDU', order: 6, arr: '20:40', dep: '20:45', dist: 493, day: 1, platform: '2' },
      { code: 'VPT', order: 7, arr: '21:18', dep: '21:20', dist: 537, day: 1, platform: '2' },
      { code: 'TEN', order: 8, arr: '22:40', dep: '22:40', dist: 650, day: 1, platform: '1' }
    ]
  },
  {
    number: '20666',
    name: 'Tirunelveli - Chennai Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'TEN',
    dest: 'MS',
    dep: '06:00',
    arr: '13:50',
    duration: '7h 50m',
    days: 'Mon,Wed,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'TEN', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '1' },
      { code: 'VPT', order: 2, arr: '07:08', dep: '07:10', dist: 113, day: 1, platform: '1' },
      { code: 'MDU', order: 3, arr: '07:50', dep: '07:55', dist: 157, day: 1, platform: '1' },
      { code: 'DG', order: 4, arr: '08:40', dep: '08:42', dist: 219, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '09:45', dep: '09:50', dist: 314, day: 1, platform: '1' },
      { code: 'VM', order: 6, arr: '11:50', dep: '11:52', dist: 491, day: 1, platform: '2' },
      { code: 'TBM', order: 7, arr: '13:13', dep: '13:15', dist: 625, day: 1, platform: '7' },
      { code: 'MS', order: 8, arr: '13:50', dep: '13:50', dist: 650, day: 1, platform: '9' }
    ]
  },
  {
    number: '12635',
    name: 'Vaigai Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'MDU',
    dep: '13:50',
    arr: '21:30',
    duration: '7h 40m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'MS', order: 1, arr: '13:50', dep: '13:50', dist: 0, day: 1, platform: '4' },
      { code: 'TBM', order: 2, arr: '14:18', dep: '14:20', dist: 25, day: 1, platform: '7' },
      { code: 'CGL', order: 3, arr: '14:48', dep: '14:50', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '16:00', dep: '16:05', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '18:50', dep: '18:55', dist: 336, day: 1, platform: '3' },
      { code: 'DG', order: 6, arr: '20:03', dep: '20:05', dist: 431, day: 1, platform: '2' },
      { code: 'MDU', order: 7, arr: '21:30', dep: '21:30', dist: 493, day: 1, platform: '2' }
    ]
  },
  {
    number: '12636',
    name: 'Vaigai Superfast Express (Return)',
    type: 'Superfast',
    source: 'MDU',
    dest: 'MS',
    dep: '07:10',
    arr: '14:35',
    duration: '7h 25m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'MDU', order: 1, arr: '07:10', dep: '07:10', dist: 0, day: 1, platform: '2' },
      { code: 'DG', order: 2, arr: '08:03', dep: '08:05', dist: 62, day: 1, platform: '3' },
      { code: 'TPJ', order: 3, arr: '09:15', dep: '09:20', dist: 157, day: 1, platform: '1' },
      { code: 'VM', order: 4, arr: '12:00', dep: '12:05', dist: 334, day: 1, platform: '3' },
      { code: 'CGL', order: 5, arr: '13:18', dep: '13:20', dist: 437, day: 1, platform: '5' },
      { code: 'TBM', order: 6, arr: '13:48', dep: '13:50', dist: 468, day: 1, platform: '7' },
      { code: 'MS', order: 7, arr: '14:35', dep: '14:35', dist: 493, day: 1, platform: '5' }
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
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '21:40', dep: '21:40', dist: 0, day: 1, platform: '4' },
      { code: 'TBM', order: 2, arr: '22:08', dep: '22:10', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '22:38', dep: '22:40', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '00:05', dep: '00:10', dist: 159, day: 2, platform: '1' },
      { code: 'TPJ', order: 5, arr: '02:40', dep: '02:45', dist: 336, day: 2, platform: '3' },
      { code: 'DG', order: 6, arr: '04:00', dep: '04:05', dist: 431, day: 2, platform: '2' },
      { code: 'MDU', order: 7, arr: '05:35', dep: '05:35', dist: 493, day: 2, platform: '1' }
    ]
  },
  {
    number: '12638',
    name: 'Pandian Superfast Express (Return)',
    type: 'Superfast',
    source: 'MDU',
    dest: 'MS',
    dep: '21:35',
    arr: '05:15',
    duration: '7h 40m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MDU', order: 1, arr: '21:35', dep: '21:35', dist: 0, day: 1, platform: '1' },
      { code: 'DG', order: 2, arr: '22:28', dep: '22:30', dist: 62, day: 1, platform: '3' },
      { code: 'TPJ', order: 3, arr: '23:45', dep: '23:50', dist: 157, day: 1, platform: '1' },
      { code: 'VM', order: 4, arr: '02:15', dep: '02:20', dist: 334, day: 2, platform: '3' },
      { code: 'CGL', order: 5, arr: '03:48', dep: '03:50', dist: 437, day: 2, platform: '5' },
      { code: 'TBM', order: 6, arr: '04:18', dep: '04:20', dist: 468, day: 2, platform: '7' },
      { code: 'MS', order: 7, arr: '05:15', dep: '05:15', dist: 493, day: 2, platform: '4' }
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
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '20:10', dep: '20:10', dist: 0, day: 1, platform: '7' },
      { code: 'TBM', order: 2, arr: '20:38', dep: '20:40', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '21:08', dep: '21:10', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '22:35', dep: '22:40', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '01:10', dep: '01:15', dist: 336, day: 2, platform: '2' },
      { code: 'DG', order: 6, arr: '02:28', dep: '02:30', dist: 431, day: 2, platform: '2' },
      { code: 'MDU', order: 7, arr: '03:30', dep: '03:35', dist: 493, day: 2, platform: '1' },
      { code: 'VPT', order: 8, arr: '04:18', dep: '04:20', dist: 537, day: 2, platform: '2' },
      { code: 'TEN', order: 9, arr: '06:40', dep: '06:40', dist: 650, day: 2, platform: '1' }
    ]
  },
  {
    number: '12632',
    name: 'Nellai Superfast Express (Return)',
    type: 'Superfast',
    source: 'TEN',
    dest: 'MS',
    dep: '20:05',
    arr: '06:35',
    duration: '10h 30m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'TEN', order: 1, arr: '20:05', dep: '20:05', dist: 0, day: 1, platform: '1' },
      { code: 'VPT', order: 2, arr: '21:33', dep: '21:35', dist: 113, day: 1, platform: '2' },
      { code: 'MDU', order: 3, arr: '22:20', dep: '22:25', dist: 157, day: 1, platform: '2' },
      { code: 'DG', order: 4, arr: '23:23', dep: '23:25', dist: 219, day: 1, platform: '3' },
      { code: 'TPJ', order: 5, arr: '00:50', dep: '00:55', dist: 314, day: 2, platform: '1' },
      { code: 'VM', order: 6, arr: '03:25', dep: '03:30', dist: 491, day: 2, platform: '3' },
      { code: 'CGL', order: 7, arr: '04:58', dep: '05:00', dist: 594, day: 2, platform: '5' },
      { code: 'TBM', order: 8, arr: '05:28', dep: '05:30', dist: 625, day: 2, platform: '7' },
      { code: 'MS', order: 9, arr: '06:35', dep: '06:35', dist: 650, day: 2, platform: '7' }
    ]
  },
  {
    number: '12633',
    name: 'Kanyakumari Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'CAPE',
    dep: '17:20',
    arr: '05:30',
    duration: '12h 10m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '17:20', dep: '17:20', dist: 0, day: 1, platform: '5' },
      { code: 'TBM', order: 2, arr: '17:48', dep: '17:50', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '18:18', dep: '18:20', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '19:45', dep: '19:50', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '22:15', dep: '22:20', dist: 336, day: 1, platform: '1' },
      { code: 'DG', order: 6, arr: '23:38', dep: '23:40', dist: 431, day: 1, platform: '2' },
      { code: 'MDU', order: 7, arr: '00:45', dep: '00:50', dist: 493, day: 2, platform: '1' },
      { code: 'VPT', order: 8, arr: '01:33', dep: '01:35', dist: 537, day: 2, platform: '2' },
      { code: 'TEN', order: 9, arr: '03:15', dep: '03:20', dist: 650, day: 2, platform: '1' },
      { code: 'NCJ', order: 10, arr: '04:40', dep: '04:45', dist: 724, day: 2, platform: '2' },
      { code: 'CAPE', order: 11, arr: '05:30', dep: '05:30', dist: 740, day: 2, platform: '1' }
    ]
  },
  {
    number: '12634',
    name: 'Kanyakumari Superfast Express (Return)',
    type: 'Superfast',
    source: 'CAPE',
    dest: 'MS',
    dep: '17:50',
    arr: '06:10',
    duration: '12h 20m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'CAPE', order: 1, arr: '17:50', dep: '17:50', dist: 0, day: 1, platform: '1' },
      { code: 'NCJ', order: 2, arr: '18:10', dep: '18:15', dist: 16, day: 1, platform: '2' },
      { code: 'TEN', order: 3, arr: '19:30', dep: '19:35', dist: 90, day: 1, platform: '2' },
      { code: 'VPT', order: 4, arr: '21:03', dep: '21:05', dist: 203, day: 1, platform: '2' },
      { code: 'MDU', order: 5, arr: '21:55', dep: '22:00', dist: 247, day: 1, platform: '2' },
      { code: 'DG', order: 6, arr: '22:58', dep: '23:00', dist: 309, day: 1, platform: '3' },
      { code: 'TPJ', order: 7, arr: '00:25', dep: '00:30', dist: 404, day: 2, platform: '1' },
      { code: 'VM', order: 8, arr: '03:00', dep: '03:05', dist: 581, day: 2, platform: '3' },
      { code: 'CGL', order: 9, arr: '04:33', dep: '04:35', dist: 684, day: 2, platform: '5' },
      { code: 'TBM', order: 10, arr: '05:03', dep: '05:05', dist: 715, day: 2, platform: '7' },
      { code: 'MS', order: 11, arr: '06:10', dep: '06:10', dist: 740, day: 2, platform: '8' }
    ]
  },
  {
    number: '12653',
    name: 'Rockfort Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'TPJ',
    dep: '23:35',
    arr: '05:00',
    duration: '5h 25m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '23:35', dep: '23:35', dist: 0, day: 1, platform: '5' },
      { code: 'TBM', order: 2, arr: '00:03', dep: '00:05', dist: 25, day: 2, platform: '8' },
      { code: 'CGL', order: 3, arr: '00:33', dep: '00:35', dist: 56, day: 2, platform: '6' },
      { code: 'VM', order: 4, arr: '02:00', dep: '02:05', dist: 159, day: 2, platform: '1' },
      { code: 'TPJ', order: 5, arr: '05:00', dep: '05:00', dist: 336, day: 2, platform: '1' }
    ]
  },
  {
    number: '12654',
    name: 'Rockfort Superfast Express (Return)',
    type: 'Superfast',
    source: 'TPJ',
    dest: 'MS',
    dep: '22:50',
    arr: '04:10',
    duration: '5h 20m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'TPJ', order: 1, arr: '22:50', dep: '22:50', dist: 0, day: 1, platform: '1' },
      { code: 'VM', order: 2, arr: '01:20', dep: '01:25', dist: 177, day: 2, platform: '3' },
      { code: 'CGL', order: 3, arr: '02:43', dep: '02:45', dist: 280, day: 2, platform: '5' },
      { code: 'TBM', order: 4, arr: '03:13', dep: '03:15', dist: 311, day: 2, platform: '7' },
      { code: 'MS', order: 5, arr: '04:10', dep: '04:10', dist: 336, day: 2, platform: '4' }
    ]
  },
  {
    number: '12693',
    name: 'Pearl City Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'TN',
    dep: '19:30',
    arr: '06:15',
    duration: '10h 45m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '19:30', dep: '19:30', dist: 0, day: 1, platform: '6' },
      { code: 'TBM', order: 2, arr: '19:58', dep: '20:00', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '20:28', dep: '20:30', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '21:55', dep: '22:00', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '00:30', dep: '00:35', dist: 336, day: 2, platform: '2' },
      { code: 'DG', order: 6, arr: '01:48', dep: '01:50', dist: 431, day: 2, platform: '2' },
      { code: 'MDU', order: 7, arr: '02:50', dep: '02:55', dist: 493, day: 2, platform: '1' },
      { code: 'VPT', order: 8, arr: '03:38', dep: '03:40', dist: 537, day: 2, platform: '2' },
      { code: 'TN', order: 9, arr: '06:15', dep: '06:15', dist: 656, day: 2, platform: '1' }
    ]
  },
  {
    number: '12694',
    name: 'Pearl City Superfast Express (Return)',
    type: 'Superfast',
    source: 'TN',
    dest: 'MS',
    dep: '20:20',
    arr: '07:30',
    duration: '11h 10m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'TN', order: 1, arr: '20:20', dep: '20:20', dist: 0, day: 1, platform: '1' },
      { code: 'VPT', order: 2, arr: '22:18', dep: '22:20', dist: 119, day: 1, platform: '2' },
      { code: 'MDU', order: 3, arr: '23:10', dep: '23:15', dist: 163, day: 1, platform: '2' },
      { code: 'DG', order: 4, arr: '00:13', dep: '00:15', dist: 225, day: 2, platform: '3' },
      { code: 'TPJ', order: 5, arr: '01:40', dep: '01:45', dist: 320, day: 2, platform: '1' },
      { code: 'VM', order: 6, arr: '04:15', dep: '04:20', dist: 497, day: 2, platform: '3' },
      { code: 'CGL', order: 7, arr: '05:48', dep: '05:50', dist: 600, day: 2, platform: '5' },
      { code: 'TBM', order: 8, arr: '06:18', dep: '06:20', dist: 631, day: 2, platform: '7' },
      { code: 'MS', order: 9, arr: '07:30', dep: '07:30', dist: 656, day: 2, platform: '6' }
    ]
  },

  // =========================================================================
  // 3. RAMESWARAM, KARAIKKUDI & DELTA ROUTES (UP & DOWN)
  // =========================================================================
  {
    number: '22661',
    name: 'Sethu Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'RMM',
    dep: '17:45',
    arr: '04:15',
    duration: '10h 30m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '17:45', dep: '17:45', dist: 0, day: 1, platform: '7' },
      { code: 'TBM', order: 2, arr: '18:13', dep: '18:15', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '18:43', dep: '18:45', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '20:20', dep: '20:25', dist: 159, day: 1, platform: '1' },
      { code: 'TPJ', order: 5, arr: '23:15', dep: '23:20', dist: 336, day: 1, platform: '3' },
      { code: 'KKDI', order: 6, arr: '00:58', dep: '01:00', dist: 426, day: 2, platform: '1' },
      { code: 'RMM', order: 7, arr: '04:15', dep: '04:15', dist: 601, day: 2, platform: '1' }
    ]
  },
  {
    number: '22662',
    name: 'Sethu Superfast Express (Return)',
    type: 'Superfast',
    source: 'RMM',
    dest: 'MS',
    dep: '20:20',
    arr: '07:10',
    duration: '10h 50m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'RMM', order: 1, arr: '20:20', dep: '20:20', dist: 0, day: 1, platform: '1' },
      { code: 'KKDI', order: 2, arr: '23:18', dep: '23:20', dist: 175, day: 1, platform: '2' },
      { code: 'TPJ', order: 3, arr: '01:15', dep: '01:20', dist: 265, day: 2, platform: '1' },
      { code: 'VM', order: 4, arr: '04:05', dep: '04:10', dist: 442, day: 2, platform: '3' },
      { code: 'CGL', order: 5, arr: '05:38', dep: '05:40', dist: 545, day: 2, platform: '5' },
      { code: 'TBM', order: 6, arr: '06:08', dep: '06:10', dist: 576, day: 2, platform: '7' },
      { code: 'MS', order: 7, arr: '07:10', dep: '07:10', dist: 601, day: 2, platform: '5' }
    ]
  },
  {
    number: '16849',
    name: 'Madurai - Rameswaram Express',
    type: 'Express',
    source: 'MDU',
    dest: 'RMM',
    dep: '06:30',
    arr: '10:05',
    duration: '3h 35m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.5,
    multiplier: 1.0,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'MDU', order: 1, arr: '06:30', dep: '06:30', dist: 0, day: 1, platform: '3' },
      { code: 'RMM', order: 2, arr: '10:05', dep: '10:05', dist: 161, day: 1, platform: '2' }
    ]
  },
  {
    number: '16850',
    name: 'Rameswaram - Madurai Express',
    type: 'Express',
    source: 'RMM',
    dest: 'MDU',
    dep: '14:25',
    arr: '18:10',
    duration: '3h 45m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.5,
    multiplier: 1.0,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'RMM', order: 1, arr: '14:25', dep: '14:25', dist: 0, day: 1, platform: '2' },
      { code: 'MDU', order: 2, arr: '18:10', dep: '18:10', dist: 161, day: 1, platform: '4' }
    ]
  },
  {
    number: '16321',
    name: 'Coimbatore - Nagercoil Express',
    type: 'Express',
    source: 'CBE',
    dest: 'NCJ',
    dep: '08:00',
    arr: '19:30',
    duration: '11h 30m',
    days: 'Daily',
    classes: '2A,3A,SL,2S',
    rating: 4.6,
    multiplier: 1.1,
    classes_data: superfastStandard,
    route: [
      { code: 'CBE', order: 1, arr: '08:00', dep: '08:00', dist: 0, day: 1, platform: '2' },
      { code: 'TUP', order: 2, arr: '08:48', dep: '08:50', dist: 51, day: 1, platform: '2' },
      { code: 'ED', order: 3, arr: '09:40', dep: '09:45', dist: 101, day: 1, platform: '3' },
      { code: 'KRR', order: 4, arr: '10:58', dep: '11:00', dist: 166, day: 1, platform: '2' },
      { code: 'DG', order: 5, arr: '12:45', dep: '12:50', dist: 240, day: 1, platform: '2' },
      { code: 'MDU', order: 6, arr: '14:05', dep: '14:10', dist: 302, day: 1, platform: '3' },
      { code: 'VPT', order: 7, arr: '14:58', dep: '15:00', dist: 346, day: 1, platform: '2' },
      { code: 'TEN', order: 8, arr: '17:15', dep: '17:20', dist: 459, day: 1, platform: '1' },
      { code: 'NCJ', order: 9, arr: '19:30', dep: '19:30', dist: 533, day: 1, platform: '3' }
    ]
  },
  {
    number: '16322',
    name: 'Nagercoil - Coimbatore Express',
    type: 'Express',
    source: 'NCJ',
    dest: 'CBE',
    dep: '07:35',
    arr: '19:00',
    duration: '11h 25m',
    days: 'Daily',
    classes: '2A,3A,SL,2S',
    rating: 4.6,
    multiplier: 1.1,
    classes_data: superfastStandard,
    route: [
      { code: 'NCJ', order: 1, arr: '07:35', dep: '07:35', dist: 0, day: 1, platform: '3' },
      { code: 'TEN', order: 2, arr: '09:10', dep: '09:15', dist: 74, day: 1, platform: '2' },
      { code: 'VPT', order: 3, arr: '10:43', dep: '10:45', dist: 187, day: 1, platform: '1' },
      { code: 'MDU', order: 4, arr: '11:45', dep: '11:50', dist: 231, day: 1, platform: '1' },
      { code: 'DG', order: 5, arr: '13:00', dep: '13:05', dist: 293, day: 1, platform: '3' },
      { code: 'KRR', order: 6, arr: '14:38', dep: '14:40', dist: 367, day: 1, platform: '1' },
      { code: 'ED', order: 7, arr: '16:05', dep: '16:10', dist: 432, day: 1, platform: '2' },
      { code: 'TUP', order: 8, arr: '17:03', dep: '17:05', dist: 482, day: 1, platform: '1' },
      { code: 'CBE', order: 9, arr: '19:00', dep: '19:00', dist: 533, day: 1, platform: '1' }
    ]
  },
  {
    number: '22675',
    name: 'Cholan Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'TPJ',
    dep: '07:15',
    arr: '15:00',
    duration: '7h 45m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'MS', order: 1, arr: '07:15', dep: '07:15', dist: 0, day: 1, platform: '4' },
      { code: 'TBM', order: 2, arr: '07:43', dep: '07:45', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '08:13', dep: '08:15', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '09:50', dep: '09:55', dist: 159, day: 1, platform: '2' },
      { code: 'CUPJ', order: 5, arr: '10:48', dep: '10:50', dist: 205, day: 1, platform: '1' },
      { code: 'CDM', order: 6, arr: '11:28', dep: '11:30', dist: 244, day: 1, platform: '1' },
      { code: 'MV', order: 7, arr: '12:13', dep: '12:15', dist: 281, day: 1, platform: '1' },
      { code: 'KMU', order: 8, arr: '12:48', dep: '12:50', dist: 312, day: 1, platform: '1' },
      { code: 'TJ', order: 9, arr: '13:33', dep: '13:35', dist: 351, day: 1, platform: '1' },
      { code: 'TPJ', order: 10, arr: '15:00', dep: '15:00', dist: 401, day: 1, platform: '3' }
    ]
  },
  {
    number: '22676',
    name: 'Cholan Superfast Express (Return)',
    type: 'Superfast',
    source: 'TPJ',
    dest: 'MS',
    dep: '10:15',
    arr: '17:30',
    duration: '7h 15m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'TPJ', order: 1, arr: '10:15', dep: '10:15', dist: 0, day: 1, platform: '3' },
      { code: 'TJ', order: 2, arr: '11:00', dep: '11:02', dist: 50, day: 1, platform: '1' },
      { code: 'KMU', order: 3, arr: '11:43', dep: '11:45', dist: 89, day: 1, platform: '1' },
      { code: 'MV', order: 4, arr: '12:18', dep: '12:20', dist: 120, day: 1, platform: '1' },
      { code: 'CDM', order: 5, arr: '13:03', dep: '13:05', dist: 157, day: 1, platform: '1' },
      { code: 'CUPJ', order: 6, arr: '13:43', dep: '13:45', dist: 196, day: 1, platform: '1' },
      { code: 'VM', order: 7, arr: '14:40', dep: '14:45', dist: 242, day: 1, platform: '3' },
      { code: 'CGL', order: 8, arr: '15:58', dep: '16:00', dist: 345, day: 1, platform: '5' },
      { code: 'TBM', order: 9, arr: '16:28', dep: '16:30', dist: 376, day: 1, platform: '7' },
      { code: 'MS', order: 10, arr: '17:30', dep: '17:30', dist: 401, day: 1, platform: '5' }
    ]
  },
  {
    number: '20681',
    name: 'Silambu Superfast Express',
    type: 'Superfast',
    source: 'MS',
    dest: 'TSI',
    dep: '20:25',
    arr: '08:00',
    duration: '11h 35m',
    days: 'Wed,Fri,Sat',
    classes: '2A,3A,SL',
    rating: 4.6,
    multiplier: 1.2,
    classes_data: superfastStandard,
    route: [
      { code: 'MS', order: 1, arr: '20:25', dep: '20:25', dist: 0, day: 1, platform: '8' },
      { code: 'TBM', order: 2, arr: '20:53', dep: '20:55', dist: 25, day: 1, platform: '8' },
      { code: 'CGL', order: 3, arr: '21:23', dep: '21:25', dist: 56, day: 1, platform: '6' },
      { code: 'VM', order: 4, arr: '22:50', dep: '22:55', dist: 159, day: 1, platform: '2' },
      { code: 'TPJ', order: 5, arr: '01:50', dep: '01:55', dist: 336, day: 2, platform: '2' },
      { code: 'KKDI', order: 6, arr: '03:13', dep: '03:15', dist: 426, day: 2, platform: '1' },
      { code: 'SVKS', order: 7, arr: '05:43', dep: '05:45', dist: 546, day: 2, platform: '1' },
      { code: 'TSI', order: 8, arr: '08:00', dep: '08:00', dist: 638, day: 2, platform: '2' }
    ]
  },
  {
    number: '20682',
    name: 'Silambu Superfast Express (Return)',
    type: 'Superfast',
    source: 'TSI',
    dest: 'MS',
    dep: '16:15',
    arr: '04:15',
    duration: '12h 00m',
    days: 'Thu,Sat,Sun',
    classes: '2A,3A,SL',
    rating: 4.6,
    multiplier: 1.2,
    classes_data: superfastStandard,
    route: [
      { code: 'TSI', order: 1, arr: '16:15', dep: '16:15', dist: 0, day: 1, platform: '2' },
      { code: 'SVKS', order: 2, arr: '18:18', dep: '18:20', dist: 92, day: 1, platform: '1' },
      { code: 'KKDI', order: 3, arr: '20:53', dep: '20:55', dist: 212, day: 1, platform: '1' },
      { code: 'TPJ', order: 4, arr: '22:30', dep: '22:35', dist: 302, day: 1, platform: '3' },
      { code: 'VM', order: 5, arr: '01:10', dep: '01:15', dist: 479, day: 2, platform: '3' },
      { code: 'CGL', order: 6, arr: '02:38', dep: '02:40', dist: 582, day: 2, platform: '5' },
      { code: 'TBM', order: 7, arr: '03:08', dep: '03:10', dist: 613, day: 2, platform: '7' },
      { code: 'MS', order: 8, arr: '04:15', dep: '04:15', dist: 638, day: 2, platform: '8' }
    ]
  },

  // =========================================================================
  // 4. KERALA STATE & INTERSTATE CORRIDORS (UP & DOWN)
  // =========================================================================
  {
    number: '20633',
    name: 'Kasaragod - TVC Vande Bharat (via Kottayam)',
    type: 'Vande Bharat',
    source: 'KGQ',
    dest: 'TVC',
    dep: '14:30',
    arr: '22:35',
    duration: '8h 05m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'KGQ', order: 1, arr: '14:30', dep: '14:30', dist: 0, day: 1, platform: '1' },
      { code: 'CAN', order: 2, arr: '15:28', dep: '15:30', dist: 86, day: 1, platform: '1' },
      { code: 'CLT', order: 3, arr: '16:28', dep: '16:30', dist: 175, day: 1, platform: '1' },
      { code: 'SRR', order: 4, arr: '17:28', dep: '17:30', dist: 261, day: 1, platform: '5' },
      { code: 'TCR', order: 5, arr: '18:03', dep: '18:05', dist: 294, day: 1, platform: '1' },
      { code: 'ERN', order: 6, arr: '19:03', dep: '19:05', dist: 366, day: 1, platform: '2' },
      { code: 'KTYM', order: 7, arr: '20:00', dep: '20:03', dist: 426, day: 1, platform: '2' },
      { code: 'QLN', order: 8, arr: '21:30', dep: '21:32', dist: 521, day: 1, platform: '1' },
      { code: 'TVC', order: 9, arr: '22:35', dep: '22:35', dist: 586, day: 1, platform: '1' }
    ]
  },
  {
    number: '20634',
    name: 'TVC - Kasaragod Vande Bharat (via Kottayam)',
    type: 'Vande Bharat',
    source: 'TVC',
    dest: 'KGQ',
    dep: '05:15',
    arr: '13:20',
    duration: '8h 05m',
    days: 'Mon,Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'TVC', order: 1, arr: '05:15', dep: '05:15', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '06:08', dep: '06:10', dist: 65, day: 1, platform: '1' },
      { code: 'KTYM', order: 3, arr: '07:24', dep: '07:27', dist: 160, day: 1, platform: '1' },
      { code: 'ERN', order: 4, arr: '08:25', dep: '08:28', dist: 220, day: 1, platform: '1' },
      { code: 'TCR', order: 5, arr: '09:30', dep: '09:32', dist: 292, day: 1, platform: '2' },
      { code: 'SRR', order: 6, arr: '10:05', dep: '10:07', dist: 325, day: 1, platform: '6' },
      { code: 'CLT', order: 7, arr: '11:03', dep: '11:05', dist: 411, day: 1, platform: '3' },
      { code: 'CAN', order: 8, arr: '12:03', dep: '12:05', dist: 500, day: 1, platform: '2' },
      { code: 'KGQ', order: 9, arr: '13:20', dep: '13:20', dist: 586, day: 1, platform: '2' }
    ]
  },
  {
    number: '20631',
    name: 'Kasaragod - TVC Vande Bharat (via Alappuzha)',
    type: 'Vande Bharat',
    source: 'KGQ',
    dest: 'TVC',
    dep: '07:00',
    arr: '15:05',
    duration: '8h 05m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'KGQ', order: 1, arr: '07:00', dep: '07:00', dist: 0, day: 1, platform: '2' },
      { code: 'CAN', order: 2, arr: '07:55', dep: '07:57', dist: 86, day: 1, platform: '1' },
      { code: 'CLT', order: 3, arr: '08:57', dep: '08:59', dist: 175, day: 1, platform: '1' },
      { code: 'SRR', order: 4, arr: '09:58', dep: '10:00', dist: 261, day: 1, platform: '4' },
      { code: 'TCR', order: 5, arr: '10:38', dep: '10:40', dist: 294, day: 1, platform: '1' },
      { code: 'ERS', order: 6, arr: '11:45', dep: '11:48', dist: 366, day: 1, platform: '1' },
      { code: 'ALLP', order: 7, arr: '12:38', dep: '12:40', dist: 423, day: 1, platform: '1' },
      { code: 'QLN', order: 8, arr: '13:50', dep: '13:52', dist: 508, day: 1, platform: '1' },
      { code: 'TVC', order: 9, arr: '15:05', dep: '15:05', dist: 573, day: 1, platform: '1' }
    ]
  },
  {
    number: '20632',
    name: 'TVC - Kasaragod Vande Bharat (via Alappuzha)',
    type: 'Vande Bharat',
    source: 'TVC',
    dest: 'KGQ',
    dep: '16:05',
    arr: '23:58',
    duration: '7h 53m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'TVC', order: 1, arr: '16:05', dep: '16:05', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '16:53', dep: '16:55', dist: 65, day: 1, platform: '1' },
      { code: 'ALLP', order: 3, arr: '17:55', dep: '17:57', dist: 150, day: 1, platform: '1' },
      { code: 'ERS', order: 4, arr: '18:50', dep: '18:53', dist: 207, day: 1, platform: '2' },
      { code: 'TCR', order: 5, arr: '19:53', dep: '19:55', dist: 279, day: 1, platform: '2' },
      { code: 'SRR', order: 6, arr: '20:30', dep: '20:32', dist: 312, day: 1, platform: '6' },
      { code: 'CLT', order: 7, arr: '21:32', dep: '21:34', dist: 398, day: 1, platform: '3' },
      { code: 'CAN', order: 8, arr: '22:36', dep: '22:38', dist: 487, day: 1, platform: '2' },
      { code: 'KGQ', order: 9, arr: '23:58', dep: '23:58', dist: 573, day: 1, platform: '1' }
    ]
  },
  {
    number: '12075',
    name: 'Kozhikode - TVC Jan Shatabdi Express',
    type: 'Shatabdi',
    source: 'CLT',
    dest: 'TVC',
    dep: '13:45',
    arr: '21:35',
    duration: '7h 50m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'CLT', order: 1, arr: '13:45', dep: '13:45', dist: 0, day: 1, platform: '1' },
      { code: 'TIR', order: 2, arr: '14:19', dep: '14:20', dist: 41, day: 1, platform: '3' },
      { code: 'SRR', order: 3, arr: '15:00', dep: '15:05', dist: 86, day: 1, platform: '6' },
      { code: 'TCR', order: 4, arr: '15:38', dep: '15:40', dist: 119, day: 1, platform: '1' },
      { code: 'AWY', order: 5, arr: '16:28', dep: '16:30', dist: 174, day: 1, platform: '1' },
      { code: 'ERS', order: 6, arr: '17:20', dep: '17:25', dist: 193, day: 1, platform: '4' },
      { code: 'ALLP', order: 7, arr: '18:23', dep: '18:25', dist: 250, day: 1, platform: '1' },
      { code: 'KYJ', order: 8, arr: '19:10', dep: '19:12', dist: 293, day: 1, platform: '2' },
      { code: 'QLN', order: 9, arr: '19:58', dep: '20:00', dist: 334, day: 1, platform: '1' },
      { code: 'TVC', order: 10, arr: '21:35', dep: '21:35', dist: 399, day: 1, platform: '2' }
    ]
  },
  {
    number: '12076',
    name: 'TVC - Kozhikode Jan Shatabdi Express',
    type: 'Shatabdi',
    source: 'TVC',
    dest: 'CLT',
    dep: '05:55',
    arr: '13:00',
    duration: '7h 05m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'TVC', order: 1, arr: '05:55', dep: '05:55', dist: 0, day: 1, platform: '2' },
      { code: 'QLN', order: 2, arr: '06:48', dep: '06:50', dist: 65, day: 1, platform: '1' },
      { code: 'KYJ', order: 3, arr: '07:33', dep: '07:35', dist: 106, day: 1, platform: '1' },
      { code: 'ALLP', order: 4, arr: '08:18', dep: '08:20', dist: 149, day: 1, platform: '1' },
      { code: 'ERS', order: 5, arr: '09:12', dep: '09:17', dist: 206, day: 1, platform: '1' },
      { code: 'AWY', order: 6, arr: '09:39', dep: '09:40', dist: 225, day: 1, platform: '3' },
      { code: 'TCR', order: 7, arr: '10:33', dep: '10:35', dist: 280, day: 1, platform: '2' },
      { code: 'SRR', order: 8, arr: '11:20', dep: '11:25', dist: 313, day: 1, platform: '5' },
      { code: 'TIR', order: 9, arr: '12:05', dep: '12:06', dist: 358, day: 1, platform: '1' },
      { code: 'CLT', order: 10, arr: '13:00', dep: '13:00', dist: 399, day: 1, platform: '3' }
    ]
  },
  {
    number: '12081',
    name: 'Kannur - TVC Jan Shatabdi Express',
    type: 'Shatabdi',
    source: 'CAN',
    dest: 'TVC',
    dep: '04:50',
    arr: '14:25',
    duration: '9h 35m',
    days: 'Mon,Tue,Thu,Fri,Sat',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'CAN', order: 1, arr: '04:50', dep: '04:50', dist: 0, day: 1, platform: '1' },
      { code: 'TLY', order: 2, arr: '05:09', dep: '05:10', dist: 21, day: 1, platform: '2' },
      { code: 'CLT', order: 3, arr: '06:05', dep: '06:10', dist: 89, day: 1, platform: '1' },
      { code: 'TIR', order: 4, arr: '06:44', dep: '06:45', dist: 130, day: 1, platform: '3' },
      { code: 'SRR', order: 5, arr: '07:30', dep: '07:35', dist: 175, day: 1, platform: '6' },
      { code: 'TCR', order: 6, arr: '08:13', dep: '08:15', dist: 208, day: 1, platform: '1' },
      { code: 'ERN', order: 7, arr: '09:40', dep: '09:43', dist: 280, day: 1, platform: '2' },
      { code: 'KTYM', order: 8, arr: '10:52', dep: '10:55', dist: 340, day: 1, platform: '2' },
      { code: 'QLN', order: 9, arr: '12:43', dep: '12:45', dist: 435, day: 1, platform: '1' },
      { code: 'TVC', order: 10, arr: '14:25', dep: '14:25', dist: 500, day: 1, platform: '1' }
    ]
  },
  {
    number: '12082',
    name: 'TVC - Kannur Jan Shatabdi Express',
    type: 'Shatabdi',
    source: 'TVC',
    dest: 'CAN',
    dep: '14:50',
    arr: '00:25',
    duration: '9h 35m',
    days: 'Sun,Mon,Wed,Thu,Fri',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'TVC', order: 1, arr: '14:50', dep: '14:50', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '15:45', dep: '15:47', dist: 65, day: 1, platform: '1' },
      { code: 'KTYM', order: 3, arr: '17:20', dep: '17:23', dist: 160, day: 1, platform: '1' },
      { code: 'ERN', order: 4, arr: '18:40', dep: '18:43', dist: 220, day: 1, platform: '1' },
      { code: 'TCR', order: 5, arr: '19:50', dep: '19:52', dist: 292, day: 1, platform: '2' },
      { code: 'SRR', order: 6, arr: '20:45', dep: '20:50', dist: 325, day: 1, platform: '5' },
      { code: 'TIR', order: 7, arr: '21:33', dep: '21:35', dist: 370, day: 1, platform: '1' },
      { code: 'CLT', order: 8, arr: '22:37', dep: '22:40', dist: 411, day: 1, platform: '3' },
      { code: 'TLY', order: 9, arr: '23:34', dep: '23:35', dist: 479, day: 1, platform: '1' },
      { code: 'CAN', order: 10, arr: '00:25', dep: '00:25', dist: 500, day: 2, platform: '1' }
    ]
  },
  {
    number: '16301',
    name: 'Venad Express',
    type: 'Express',
    source: 'SRR',
    dest: 'TVC',
    dep: '14:35',
    arr: '22:20',
    duration: '7h 45m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.1,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'SRR', order: 1, arr: '14:35', dep: '14:35', dist: 0, day: 1, platform: '4' },
      { code: 'TCR', order: 2, arr: '15:11', dep: '15:13', dist: 33, day: 1, platform: '1' },
      { code: 'AWY', order: 3, arr: '16:18', dep: '16:20', dist: 88, day: 1, platform: '1' },
      { code: 'ERN', order: 4, arr: '16:43', dep: '16:45', dist: 105, day: 1, platform: '2' },
      { code: 'ERS', order: 5, arr: '17:15', dep: '17:20', dist: 107, day: 1, platform: '3' },
      { code: 'KTYM', order: 6, arr: '18:30', dep: '18:33', dist: 167, day: 1, platform: '2' },
      { code: 'KYJ', order: 7, arr: '19:43', dep: '19:45', dist: 208, day: 1, platform: '2' },
      { code: 'QLN', order: 8, arr: '20:43', dep: '20:45', dist: 249, day: 1, platform: '1' },
      { code: 'TVC', order: 9, arr: '22:20', dep: '22:20', dist: 314, day: 1, platform: '3' }
    ]
  },
  {
    number: '16302',
    name: 'Venad Express (Return)',
    type: 'Express',
    source: 'TVC',
    dest: 'SRR',
    dep: '05:25',
    arr: '12:50',
    duration: '7h 25m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.1,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'TVC', order: 1, arr: '05:25', dep: '05:25', dist: 0, day: 1, platform: '3' },
      { code: 'QLN', order: 2, arr: '06:33', dep: '06:35', dist: 65, day: 1, platform: '1' },
      { code: 'KYJ', order: 3, arr: '07:18', dep: '07:20', dist: 106, day: 1, platform: '1' },
      { code: 'KTYM', order: 4, arr: '08:28', dep: '08:31', dist: 147, day: 1, platform: '1' },
      { code: 'ERS', order: 5, arr: '09:50', dep: '09:55', dist: 207, day: 1, platform: '1' },
      { code: 'ERN', order: 6, arr: '10:05', dep: '10:07', dist: 209, day: 1, platform: '1' },
      { code: 'AWY', order: 7, arr: '10:28', dep: '10:30', dist: 226, day: 1, platform: '3' },
      { code: 'TCR', order: 8, arr: '11:33', dep: '11:35', dist: 281, day: 1, platform: '2' },
      { code: 'SRR', order: 9, arr: '12:50', dep: '12:50', dist: 314, day: 1, platform: '4' }
    ]
  },
  {
    number: '16603',
    name: 'Maveli Superfast Express',
    type: 'Superfast',
    source: 'MAQ',
    dest: 'TVC',
    dep: '17:30',
    arr: '06:20',
    duration: '12h 50m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: superfastStandard,
    route: [
      { code: 'MAQ', order: 1, arr: '17:30', dep: '17:30', dist: 0, day: 1, platform: '3' },
      { code: 'KGQ', order: 2, arr: '18:13', dep: '18:15', dist: 46, day: 1, platform: '1' },
      { code: 'CAN', order: 3, arr: '19:32', dep: '19:35', dist: 132, day: 1, platform: '1' },
      { code: 'TLY', order: 4, arr: '19:53', dep: '19:55', dist: 153, day: 1, platform: '2' },
      { code: 'CLT', order: 5, arr: '21:07', dep: '21:10', dist: 221, day: 1, platform: '1' },
      { code: 'TIR', order: 6, arr: '21:53', dep: '21:55', dist: 262, day: 1, platform: '3' },
      { code: 'SRR', order: 7, arr: '23:15', dep: '23:20', dist: 307, day: 1, platform: '6' },
      { code: 'TCR', order: 8, arr: '00:05', dep: '00:08', dist: 340, day: 2, platform: '1' },
      { code: 'AWY', order: 9, arr: '00:58', dep: '01:00', dist: 395, day: 2, platform: '1' },
      { code: 'ERS', order: 10, arr: '01:50', dep: '01:55', dist: 414, day: 2, platform: '3' },
      { code: 'ALLP', order: 11, arr: '02:58', dep: '03:00', dist: 471, day: 2, platform: '1' },
      { code: 'KYJ', order: 12, arr: '03:48', dep: '03:50', dist: 514, day: 2, platform: '2' },
      { code: 'QLN', order: 13, arr: '04:48', dep: '04:50', dist: 555, day: 2, platform: '1' },
      { code: 'TVC', order: 14, arr: '06:20', dep: '06:20', dist: 620, day: 2, platform: '2' }
    ]
  },
  {
    number: '16604',
    name: 'Maveli Superfast Express (Return)',
    type: 'Superfast',
    source: 'TVC',
    dest: 'MAQ',
    dep: '19:25',
    arr: '08:15',
    duration: '12h 50m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: superfastStandard,
    route: [
      { code: 'TVC', order: 1, arr: '19:25', dep: '19:25', dist: 0, day: 1, platform: '2' },
      { code: 'QLN', order: 2, arr: '20:28', dep: '20:30', dist: 65, day: 1, platform: '1' },
      { code: 'KYJ', order: 3, arr: '21:13', dep: '21:15', dist: 106, day: 1, platform: '1' },
      { code: 'ALLP', order: 4, arr: '22:03', dep: '22:05', dist: 149, day: 1, platform: '1' },
      { code: 'ERS', order: 5, arr: '23:25', dep: '23:30', dist: 206, day: 1, platform: '1' },
      { code: 'AWY', order: 6, arr: '23:56', dep: '23:58', dist: 225, day: 1, platform: '3' },
      { code: 'TCR', order: 7, arr: '00:48', dep: '00:50', dist: 280, day: 2, platform: '2' },
      { code: 'SRR', order: 8, arr: '01:55', dep: '02:00', dist: 313, day: 2, platform: '5' },
      { code: 'TIR', order: 9, arr: '02:43', dep: '02:45', dist: 358, day: 2, platform: '1' },
      { code: 'CLT', order: 10, arr: '03:25', dep: '03:30', dist: 399, day: 2, platform: '3' },
      { code: 'TLY', order: 11, arr: '04:28', dep: '04:30', dist: 467, day: 2, platform: '1' },
      { code: 'CAN', order: 12, arr: '04:58', dep: '05:00', dist: 488, day: 2, platform: '1' },
      { code: 'KGQ', order: 13, arr: '06:33', dep: '06:35', dist: 574, day: 2, platform: '2' },
      { code: 'MAQ', order: 14, arr: '08:15', dep: '08:15', dist: 620, day: 2, platform: '3' }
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
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '19:45', dep: '19:45', dist: 0, day: 1, platform: '9' },
      { code: 'KPD', order: 2, arr: '21:28', dep: '21:30', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '22:48', dep: '22:50', dist: 214, day: 1, platform: '3' },
      { code: 'SA', order: 4, arr: '00:12', dep: '00:15', dist: 334, day: 2, platform: '4' },
      { code: 'ED', order: 5, arr: '01:10', dep: '01:15', dist: 396, day: 2, platform: '2' },
      { code: 'TUP', order: 6, arr: '02:03', dep: '02:05', dist: 446, day: 2, platform: '1' },
      { code: 'CBE', order: 7, arr: '03:07', dep: '03:10', dist: 497, day: 2, platform: '1' },
      { code: 'PGT', order: 8, arr: '04:15', dep: '04:20', dist: 552, day: 2, platform: '1' },
      { code: 'TCR', order: 9, arr: '05:42', dep: '05:45', dist: 628, day: 2, platform: '1' },
      { code: 'AWY', order: 10, arr: '06:40', dep: '06:42', dist: 683, day: 2, platform: '1' },
      { code: 'ERN', order: 11, arr: '07:08', dep: '07:10', dist: 700, day: 2, platform: '2' },
      { code: 'KTYM', order: 12, arr: '08:35', dep: '08:38', dist: 760, day: 2, platform: '2' },
      { code: 'KYJ', order: 13, arr: '09:33', dep: '09:35', dist: 801, day: 2, platform: '2' },
      { code: 'QLN', order: 14, arr: '10:28', dep: '10:30', dist: 842, day: 2, platform: '1' },
      { code: 'TVC', order: 15, arr: '11:45', dep: '11:45', dist: 907, day: 2, platform: '1' }
    ]
  },
  {
    number: '12624',
    name: 'Thiruvananthapuram - Chennai Superfast Mail',
    type: 'Superfast',
    source: 'TVC',
    dest: 'MAS',
    dep: '15:00',
    arr: '07:45',
    duration: '16h 45m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'TVC', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '15:58', dep: '16:00', dist: 65, day: 1, platform: '1' },
      { code: 'KYJ', order: 3, arr: '16:43', dep: '16:45', dist: 106, day: 1, platform: '1' },
      { code: 'KTYM', order: 4, arr: '17:52', dep: '17:55', dist: 147, day: 1, platform: '1' },
      { code: 'ERN', order: 5, arr: '19:15', dep: '19:20', dist: 207, day: 1, platform: '1' },
      { code: 'AWY', order: 6, arr: '19:48', dep: '19:50', dist: 224, day: 1, platform: '3' },
      { code: 'TCR', order: 7, arr: '20:45', dep: '20:48', dist: 279, day: 1, platform: '2' },
      { code: 'PGT', order: 8, arr: '22:15', dep: '22:20', dist: 355, day: 1, platform: '4' },
      { code: 'CBE', order: 9, arr: '23:42', dep: '23:45', dist: 410, day: 1, platform: '3' },
      { code: 'TUP', order: 10, arr: '00:33', dep: '00:35', dist: 461, day: 2, platform: '2' },
      { code: 'ED', order: 11, arr: '01:25', dep: '01:30', dist: 511, day: 2, platform: '1' },
      { code: 'SA', order: 12, arr: '02:22', dep: '02:25', dist: 573, day: 2, platform: '3' },
      { code: 'JTJ', order: 13, arr: '04:18', dep: '04:20', dist: 693, day: 2, platform: '2' },
      { code: 'KPD', order: 14, arr: '05:28', dep: '05:30', dist: 777, day: 2, platform: '2' },
      { code: 'MAS', order: 15, arr: '07:45', dep: '07:45', dist: 907, day: 2, platform: '9' }
    ]
  },
  {
    number: '12677',
    name: 'Bengaluru - Ernakulam Superfast Intercity',
    type: 'Intercity',
    source: 'SBC',
    dest: 'ERS',
    dep: '06:10',
    arr: '16:55',
    duration: '10h 45m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'SBC', order: 1, arr: '06:10', dep: '06:10', dist: 0, day: 1, platform: '2' },
      { code: 'SA', order: 2, arr: '09:52', dep: '09:55', dist: 228, day: 1, platform: '5' },
      { code: 'ED', order: 3, arr: '10:50', dep: '10:55', dist: 288, day: 1, platform: '2' },
      { code: 'TUP', order: 4, arr: '11:38', dep: '11:40', dist: 338, day: 1, platform: '1' },
      { code: 'CBE', order: 5, arr: '12:37', dep: '12:40', dist: 389, day: 1, platform: '1' },
      { code: 'PGT', order: 6, arr: '13:52', dep: '13:55', dist: 444, day: 1, platform: '1' },
      { code: 'TCR', order: 7, arr: '15:18', dep: '15:20', dist: 520, day: 1, platform: '1' },
      { code: 'AWY', order: 8, arr: '16:08', dep: '16:10', dist: 575, day: 1, platform: '1' },
      { code: 'ERS', order: 9, arr: '16:55', dep: '16:55', dist: 594, day: 1, platform: '4' }
    ]
  },
  {
    number: '12678',
    name: 'Ernakulam - Bengaluru Superfast Intercity',
    type: 'Intercity',
    source: 'ERS',
    dest: 'SBC',
    dep: '09:10',
    arr: '19:50',
    duration: '10h 40m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.7,
    multiplier: 1.2,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'ERS', order: 1, arr: '09:10', dep: '09:10', dist: 0, day: 1, platform: '4' },
      { code: 'AWY', order: 2, arr: '09:32', dep: '09:34', dist: 19, day: 1, platform: '3' },
      { code: 'TCR', order: 3, arr: '10:18', dep: '10:20', dist: 74, day: 1, platform: '2' },
      { code: 'PGT', order: 4, arr: '11:37', dep: '11:40', dist: 150, day: 1, platform: '4' },
      { code: 'CBE', order: 5, arr: '12:52', dep: '12:55', dist: 205, day: 1, platform: '3' },
      { code: 'TUP', order: 6, arr: '13:38', dep: '13:40', dist: 256, day: 1, platform: '2' },
      { code: 'ED', order: 7, arr: '14:30', dep: '14:35', dist: 306, day: 1, platform: '1' },
      { code: 'SA', order: 8, arr: '15:27', dep: '15:30', dist: 366, day: 1, platform: '3' },
      { code: 'SBC', order: 9, arr: '19:50', dep: '19:50', dist: 594, day: 1, platform: '3' }
    ]
  },

  // =========================================================================
  // 5. MAJOR NORTH - SOUTH & NORTH INDIAN ROUTES (UP & DOWN)
  // =========================================================================
  {
    number: '12626',
    name: 'Kerala Superfast Express',
    type: 'Superfast',
    source: 'NDLS',
    dest: 'TVC',
    dep: '20:10',
    arr: '18:00',
    duration: '45h 50m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: superfastStandard,
    route: [
      { code: 'NDLS', order: 1, arr: '20:10', dep: '20:10', dist: 0, day: 1, platform: '3' },
      { code: 'MTJ', order: 2, arr: '21:38', dep: '21:40', dist: 141, day: 1, platform: '1' },
      { code: 'AGC', order: 3, arr: '22:20', dep: '22:25', dist: 195, day: 1, platform: '1' },
      { code: 'GWL', order: 4, arr: '00:03', dep: '00:05', dist: 313, day: 2, platform: '1' },
      { code: 'VGLJ', order: 5, arr: '01:30', dep: '01:38', dist: 410, day: 2, platform: '2' },
      { code: 'BPL', order: 6, arr: '05:20', dep: '05:25', dist: 702, day: 2, platform: '1' },
      { code: 'NGP', order: 7, arr: '11:45', dep: '11:50', dist: 1092, day: 2, platform: '2' },
      { code: 'BZA', order: 8, arr: '20:40', dep: '20:50', dist: 1704, day: 2, platform: '6' },
      { code: 'KPD', order: 9, arr: '03:45', dep: '03:50', dist: 2140, day: 3, platform: '1' },
      { code: 'JTJ', order: 10, arr: '05:08', dep: '05:10', dist: 2224, day: 3, platform: '3' },
      { code: 'SA', order: 11, arr: '06:42', dep: '06:45', dist: 2344, day: 3, platform: '4' },
      { code: 'ED', order: 12, arr: '07:45', dep: '07:50', dist: 2406, day: 3, platform: '2' },
      { code: 'CBE', order: 13, arr: '09:22', dep: '09:25', dist: 2507, day: 3, platform: '1' },
      { code: 'PGT', order: 14, arr: '10:42', dep: '10:45', dist: 2562, day: 3, platform: '1' },
      { code: 'TCR', order: 15, arr: '12:02', dep: '12:05', dist: 2638, day: 3, platform: '1' },
      { code: 'AWY', order: 16, arr: '13:00', dep: '13:02', dist: 2693, day: 3, platform: '1' },
      { code: 'ERN', order: 17, arr: '13:30', dep: '13:35', dist: 2710, day: 3, platform: '2' },
      { code: 'KTYM', order: 18, arr: '14:55', dep: '14:58', dist: 2770, day: 3, platform: '2' },
      { code: 'KYJ', order: 19, arr: '15:58', dep: '16:00', dist: 2811, day: 3, platform: '2' },
      { code: 'QLN', order: 20, arr: '16:50', dep: '16:55', dist: 2852, day: 3, platform: '1' },
      { code: 'TVC', order: 21, arr: '18:00', dep: '18:00', dist: 2917, day: 3, platform: '1' }
    ]
  },
  {
    number: '12625',
    name: 'Kerala Superfast Express (Return)',
    type: 'Superfast',
    source: 'TVC',
    dest: 'NDLS',
    dep: '12:30',
    arr: '13:40',
    duration: '49h 10m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.8,
    multiplier: 1.3,
    classes_data: superfastStandard,
    route: [
      { code: 'TVC', order: 1, arr: '12:30', dep: '12:30', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '13:30', dep: '13:35', dist: 65, day: 1, platform: '1' },
      { code: 'KYJ', order: 3, arr: '14:18', dep: '14:20', dist: 106, day: 1, platform: '1' },
      { code: 'KTYM', order: 4, arr: '15:25', dep: '15:28', dist: 147, day: 1, platform: '1' },
      { code: 'ERN', order: 5, arr: '16:50', dep: '16:55', dist: 207, day: 1, platform: '1' },
      { code: 'AWY', order: 6, arr: '17:22', dep: '17:24', dist: 224, day: 1, platform: '3' },
      { code: 'TCR', order: 7, arr: '18:22', dep: '18:25', dist: 279, day: 1, platform: '2' },
      { code: 'PGT', order: 8, arr: '19:50', dep: '19:55', dist: 355, day: 1, platform: '4' },
      { code: 'CBE', order: 9, arr: '21:10', dep: '21:15', dist: 410, day: 1, platform: '3' },
      { code: 'ED', order: 10, arr: '22:45', dep: '22:50', dist: 511, day: 1, platform: '1' },
      { code: 'SA', order: 11, arr: '23:42', dep: '23:45', dist: 573, day: 1, platform: '3' },
      { code: 'JTJ', order: 12, arr: '01:33', dep: '01:35', dist: 693, day: 2, platform: '2' },
      { code: 'KPD', order: 13, arr: '02:45', dep: '02:50', dist: 777, day: 2, platform: '2' },
      { code: 'BZA', order: 14, arr: '10:15', dep: '10:25', dist: 1213, day: 2, platform: '6' },
      { code: 'NGP', order: 15, arr: '19:00', dep: '19:05', dist: 1825, day: 2, platform: '1' },
      { code: 'BPL', order: 16, arr: '01:35', dep: '01:40', dist: 2215, day: 3, platform: '2' },
      { code: 'VGLJ', order: 17, arr: '05:30', dep: '05:38', dist: 2507, day: 3, platform: '1' },
      { code: 'GWL', order: 18, arr: '06:50', dep: '06:52', dist: 2604, day: 3, platform: '2' },
      { code: 'AGC', order: 19, arr: '08:45', dep: '08:50', dist: 2722, day: 3, platform: '2' },
      { code: 'MTJ', order: 20, arr: '09:30', dep: '09:32', dist: 2776, day: 3, platform: '2' },
      { code: 'NDLS', order: 21, arr: '13:40', dep: '13:40', dist: 2917, day: 3, platform: '4' }
    ]
  },
  {
    number: '12621',
    name: 'Tamil Nadu Superfast Express',
    type: 'Superfast',
    source: 'MAS',
    dest: 'NDLS',
    dep: '22:00',
    arr: '06:30',
    duration: '32h 30m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.35,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '22:00', dep: '22:00', dist: 0, day: 1, platform: '5' },
      { code: 'BZA', order: 2, arr: '03:45', dep: '03:55', dist: 431, day: 2, platform: '6' },
      { code: 'NGP', order: 3, arr: '12:35', dep: '12:40', dist: 1043, day: 2, platform: '1' },
      { code: 'BPL', order: 4, arr: '18:50', dep: '18:55', dist: 1433, day: 2, platform: '2' },
      { code: 'VGLJ', order: 5, arr: '22:30', dep: '22:38', dist: 1725, day: 2, platform: '1' },
      { code: 'GWL', order: 6, arr: '23:45', dep: '23:47', dist: 1822, day: 2, platform: '2' },
      { code: 'AGC', order: 7, arr: '01:50', dep: '01:55', dist: 1940, day: 3, platform: '2' },
      { code: 'NDLS', order: 8, arr: '06:30', dep: '06:30', dist: 2182, day: 3, platform: '3' }
    ]
  },
  {
    number: '12622',
    name: 'Tamil Nadu Superfast Express (Return)',
    type: 'Superfast',
    source: 'NDLS',
    dest: 'MAS',
    dep: '21:05',
    arr: '06:15',
    duration: '33h 10m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.8,
    multiplier: 1.35,
    classes_data: standardAC_SL,
    route: [
      { code: 'NDLS', order: 1, arr: '21:05', dep: '21:05', dist: 0, day: 1, platform: '3' },
      { code: 'AGC', order: 2, arr: '23:25', dep: '23:30', dist: 242, day: 1, platform: '1' },
      { code: 'GWL', order: 3, arr: '01:13', dep: '01:15', dist: 360, day: 2, platform: '1' },
      { code: 'VGLJ', order: 4, arr: '02:35', dep: '02:43', dist: 457, day: 2, platform: '2' },
      { code: 'BPL', order: 5, arr: '06:35', dep: '06:40', dist: 749, day: 2, platform: '1' },
      { code: 'NGP', order: 6, arr: '13:00', dep: '13:05', dist: 1139, day: 2, platform: '2' },
      { code: 'BZA', order: 7, arr: '21:55', dep: '22:05', dist: 1751, day: 2, platform: '6' },
      { code: 'MAS', order: 8, arr: '06:15', dep: '06:15', dist: 2182, day: 3, platform: '5' }
    ]
  },
  {
    number: '12615',
    name: 'Grand Trunk Express',
    type: 'Superfast',
    source: 'MAS',
    dest: 'NDLS',
    dep: '18:50',
    arr: '06:35',
    duration: '35h 45m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '18:50', dep: '18:50', dist: 0, day: 1, platform: '7' },
      { code: 'BZA', order: 2, arr: '01:45', dep: '01:55', dist: 431, day: 2, platform: '6' },
      { code: 'NGP', order: 3, arr: '11:20', dep: '11:25', dist: 1043, day: 2, platform: '1' },
      { code: 'BPL', order: 4, arr: '18:10', dep: '18:15', dist: 1433, day: 2, platform: '2' },
      { code: 'VGLJ', order: 5, arr: '22:45', dep: '22:53', dist: 1725, day: 2, platform: '1' },
      { code: 'GWL', order: 6, arr: '00:08', dep: '00:10', dist: 1822, day: 3, platform: '2' },
      { code: 'AGC', order: 7, arr: '01:58', dep: '02:00', dist: 1940, day: 3, platform: '2' },
      { code: 'MTJ', order: 8, arr: '02:43', dep: '02:45', dist: 1994, day: 3, platform: '2' },
      { code: 'NDLS', order: 9, arr: '06:35', dep: '06:35', dist: 2182, day: 3, platform: '4' }
    ]
  },
  {
    number: '12616',
    name: 'Grand Trunk Express (Return)',
    type: 'Superfast',
    source: 'NDLS',
    dest: 'MAS',
    dep: '16:10',
    arr: '04:30',
    duration: '36h 20m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.3,
    classes_data: superfastStandard,
    route: [
      { code: 'NDLS', order: 1, arr: '16:10', dep: '16:10', dist: 0, day: 1, platform: '4' },
      { code: 'MTJ', order: 2, arr: '17:40', dep: '17:45', dist: 141, day: 1, platform: '1' },
      { code: 'AGC', order: 3, arr: '18:30', dep: '18:35', dist: 195, day: 1, platform: '1' },
      { code: 'GWL', order: 4, arr: '20:20', dep: '20:22', dist: 313, day: 1, platform: '1' },
      { code: 'VGLJ', order: 5, arr: '21:50', dep: '21:58', dist: 410, day: 1, platform: '2' },
      { code: 'BPL', order: 6, arr: '01:50', dep: '01:55', dist: 702, day: 2, platform: '1' },
      { code: 'NGP', order: 7, arr: '08:35', dep: '08:40', dist: 1092, day: 2, platform: '2' },
      { code: 'BZA', order: 8, arr: '17:50', dep: '18:00', dist: 1704, day: 2, platform: '6' },
      { code: 'MAS', order: 9, arr: '04:30', dep: '04:30', dist: 2182, day: 3, platform: '7' }
    ]
  },
  {
    number: '12431',
    name: 'Thiruvananthapuram - NZM Rajdhani Express',
    type: 'Rajdhani',
    source: 'TVC',
    dest: 'NZM',
    dep: '19:15',
    arr: '12:40',
    duration: '41h 25m',
    days: 'Tue,Thu,Fri',
    classes: '1A,2A,3A',
    rating: 4.9,
    multiplier: 1.9,
    classes_data: rajdhaniClasses,
    route: [
      { code: 'TVC', order: 1, arr: '19:15', dep: '19:15', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '20:11', dep: '20:13', dist: 65, day: 1, platform: '1' },
      { code: 'ALLP', order: 3, arr: '21:33', dep: '21:35', dist: 149, day: 1, platform: '1' },
      { code: 'ERS', order: 4, arr: '22:30', dep: '22:35', dist: 206, day: 1, platform: '1' },
      { code: 'TCR', order: 5, arr: '23:48', dep: '23:50', dist: 280, day: 1, platform: '2' },
      { code: 'SRR', order: 6, arr: '00:45', dep: '00:50', dist: 313, day: 2, platform: '5' },
      { code: 'CLT', order: 7, arr: '01:57', dep: '02:00', dist: 399, day: 2, platform: '3' },
      { code: 'CAN', order: 8, arr: '03:12', dep: '03:15', dist: 488, day: 2, platform: '1' },
      { code: 'KGQ', order: 9, arr: '04:14', dep: '04:15', dist: 574, day: 2, platform: '2' },
      { code: 'MAQ', order: 10, arr: '05:20', dep: '05:25', dist: 620, day: 2, platform: '3' },
      { code: 'BZA', order: 11, arr: '18:40', dep: '18:50', dist: 1530, day: 2, platform: '6' },
      { code: 'NGP', order: 12, arr: '02:10', dep: '02:15', dist: 2142, day: 3, platform: '1' },
      { code: 'BPL', order: 13, arr: '08:15', dep: '08:20', dist: 2532, day: 3, platform: '2' },
      { code: 'VGLJ', order: 14, arr: '11:45', dep: '11:53', dist: 2824, day: 3, platform: '1' },
      { code: 'AGC', order: 15, arr: '14:20', dep: '14:25', dist: 3039, day: 3, platform: '2' },
      { code: 'NZM', order: 16, arr: '12:40', dep: '12:40', dist: 3149, day: 3, platform: '5' }
    ]
  },
  {
    number: '12432',
    name: 'NZM - Thiruvananthapuram Rajdhani Express',
    type: 'Rajdhani',
    source: 'NZM',
    dest: 'TVC',
    dep: '06:16',
    arr: '23:35',
    duration: '41h 19m',
    days: 'Sun,Tue,Wed',
    classes: '1A,2A,3A',
    rating: 4.9,
    multiplier: 1.9,
    classes_data: rajdhaniClasses,
    route: [
      { code: 'NZM', order: 1, arr: '06:16', dep: '06:16', dist: 0, day: 1, platform: '5' },
      { code: 'AGC', order: 2, arr: '08:35', dep: '08:40', dist: 188, day: 1, platform: '1' },
      { code: 'VGLJ', order: 3, arr: '11:20', dep: '11:28', dist: 403, day: 1, platform: '2' },
      { code: 'BPL', order: 4, arr: '15:20', dep: '15:25', dist: 695, day: 1, platform: '1' },
      { code: 'NGP', order: 5, arr: '21:30', dep: '21:35', dist: 1085, day: 1, platform: '2' },
      { code: 'BZA', order: 6, arr: '05:10', dep: '05:20', dist: 1697, day: 2, platform: '6' },
      { code: 'MAQ', order: 7, arr: '18:40', dep: '18:45', dist: 2529, day: 2, platform: '3' },
      { code: 'KGQ', order: 8, arr: '19:34', dep: '19:35', dist: 2575, day: 2, platform: '1' },
      { code: 'CAN', order: 9, arr: '20:37', dep: '20:40', dist: 2661, day: 2, platform: '1' },
      { code: 'CLT', order: 10, arr: '21:52', dep: '21:55', dist: 2750, day: 2, platform: '1' },
      { code: 'SRR', order: 11, arr: '23:05', dep: '23:10', dist: 2836, day: 2, platform: '6' },
      { code: 'TCR', order: 12, arr: '23:48', dep: '23:50', dist: 2869, day: 2, platform: '1' },
      { code: 'ERS', order: 13, arr: '01:05', dep: '01:10', dist: 2943, day: 3, platform: '3' },
      { code: 'ALLP', order: 14, arr: '02:08', dep: '02:10', dist: 3000, day: 3, platform: '1' },
      { code: 'QLN', order: 15, arr: '03:18', dep: '03:20', dist: 3084, day: 3, platform: '1' },
      { code: 'TVC', order: 16, arr: '23:35', dep: '23:35', dist: 3149, day: 3, platform: '1' }
    ]
  },
  {
    number: '12841',
    name: 'Coromandel Superfast Express',
    type: 'Superfast',
    source: 'HWH',
    dest: 'MAS',
    dep: '15:20',
    arr: '17:00',
    duration: '25h 40m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'HWH', order: 1, arr: '15:20', dep: '15:20', dist: 0, day: 1, platform: '8' },
      { code: 'VSKP', order: 2, arr: '04:25', dep: '04:45', dist: 882, day: 2, platform: '1' },
      { code: 'BZA', order: 3, arr: '10:05', dep: '10:15', dist: 1232, day: 2, platform: '6' },
      { code: 'MAS', order: 4, arr: '17:00', dep: '17:00', dist: 1663, day: 2, platform: '4' }
    ]
  },
  {
    number: '12842',
    name: 'Coromandel Superfast Express (Return)',
    type: 'Superfast',
    source: 'MAS',
    dest: 'HWH',
    dep: '07:00',
    arr: '10:40',
    duration: '27h 40m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.7,
    multiplier: 1.3,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '07:00', dep: '07:00', dist: 0, day: 1, platform: '4' },
      { code: 'BZA', order: 2, arr: '13:00', dep: '13:10', dist: 431, day: 1, platform: '6' },
      { code: 'VSKP', order: 3, arr: '19:40', dep: '20:00', dist: 781, day: 1, platform: '1' },
      { code: 'HWH', order: 4, arr: '10:40', dep: '10:40', dist: 1663, day: 2, platform: '8' }
    ]
  },
  {
    number: '22436',
    name: 'Vande Bharat Express (New Delhi - Varanasi)',
    type: 'Vande Bharat',
    source: 'NDLS',
    dest: 'BSB',
    dep: '06:00',
    arr: '14:00',
    duration: '8h 00m',
    days: 'Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'NDLS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '1' },
      { code: 'CNB', order: 2, arr: '10:08', dep: '10:10', dist: 440, day: 1, platform: '1' },
      { code: 'PRYJ', order: 3, arr: '12:08', dep: '12:10', dist: 635, day: 1, platform: '6' },
      { code: 'BSB', order: 4, arr: '14:00', dep: '14:00', dist: 759, day: 1, platform: '1' }
    ]
  },
  {
    number: '22435',
    name: 'Vande Bharat Express (Varanasi - New Delhi)',
    type: 'Vande Bharat',
    source: 'BSB',
    dest: 'NDLS',
    dep: '15:00',
    arr: '23:00',
    duration: '8h 00m',
    days: 'Tue,Wed,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'BSB', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1, platform: '1' },
      { code: 'PRYJ', order: 2, arr: '16:30', dep: '16:32', dist: 124, day: 1, platform: '6' },
      { code: 'CNB', order: 3, arr: '18:30', dep: '18:32', dist: 319, day: 1, platform: '1' },
      { code: 'NDLS', order: 4, arr: '23:00', dep: '23:00', dist: 759, day: 1, platform: '1' }
    ]
  },
  {
    number: '22439',
    name: 'New Delhi - SVDK Katra Vande Bharat',
    type: 'Vande Bharat',
    source: 'NDLS',
    dest: 'SVDK',
    dep: '06:00',
    arr: '14:00',
    duration: '8h 00m',
    days: 'Mon,Tue,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'NDLS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '1' },
      { code: 'CDG', order: 2, arr: '09:05', dep: '09:07', dist: 245, day: 1, platform: '1' },
      { code: 'LDH', order: 3, arr: '10:20', dep: '10:22', dist: 329, day: 1, platform: '2' },
      { code: 'JAT', order: 4, arr: '12:38', dep: '12:40', dist: 577, day: 1, platform: '1' },
      { code: 'SVDK', order: 5, arr: '14:00', dep: '14:00', dist: 655, day: 1, platform: '2' }
    ]
  },
  {
    number: '22440',
    name: 'SVDK Katra - New Delhi Vande Bharat',
    type: 'Vande Bharat',
    source: 'SVDK',
    dest: 'NDLS',
    dep: '15:00',
    arr: '23:00',
    duration: '8h 00m',
    days: 'Mon,Tue,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'SVDK', order: 1, arr: '15:00', dep: '15:00', dist: 0, day: 1, platform: '2' },
      { code: 'JAT', order: 2, arr: '16:08', dep: '16:10', dist: 78, day: 1, platform: '1' },
      { code: 'LDH', order: 3, arr: '18:38', dep: '18:40', dist: 326, day: 1, platform: '1' },
      { code: 'CDG', order: 4, arr: '19:50', dep: '19:52', dist: 410, day: 1, platform: '2' },
      { code: 'NDLS', order: 5, arr: '23:00', dep: '23:00', dist: 655, day: 1, platform: '1' }
    ]
  },
  {
    number: '12002',
    name: 'Bhopal Shatabdi Express',
    type: 'Shatabdi',
    source: 'NDLS',
    dest: 'BPL',
    dep: '06:00',
    arr: '14:40',
    duration: '8h 40m',
    days: 'Daily',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'NDLS', order: 1, arr: '06:00', dep: '06:00', dist: 0, day: 1, platform: '1' },
      { code: 'MTJ', order: 2, arr: '07:19', dep: '07:20', dist: 141, day: 1, platform: '1' },
      { code: 'AGC', order: 3, arr: '07:50', dep: '07:55', dist: 195, day: 1, platform: '1' },
      { code: 'GWL', order: 4, arr: '09:23', dep: '09:28', dist: 313, day: 1, platform: '1' },
      { code: 'VGLJ', order: 5, arr: '10:45', dep: '10:50', dist: 410, day: 1, platform: '1' },
      { code: 'BPL', order: 6, arr: '14:40', dep: '14:40', dist: 702, day: 1, platform: '1' }
    ]
  },
  {
    number: '12001',
    name: 'Bhopal Shatabdi Express (Return)',
    type: 'Shatabdi',
    source: 'BPL',
    dest: 'NDLS',
    dep: '15:15',
    arr: '23:55',
    duration: '8h 40m',
    days: 'Daily',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'BPL', order: 1, arr: '15:15', dep: '15:15', dist: 0, day: 1, platform: '1' },
      { code: 'VGLJ', order: 2, arr: '18:40', dep: '18:45', dist: 292, day: 1, platform: '1' },
      { code: 'GWL', order: 3, arr: '19:45', dep: '19:50', dist: 389, day: 1, platform: '2' },
      { code: 'AGC', order: 4, arr: '21:10', dep: '21:15', dist: 507, day: 1, platform: '2' },
      { code: 'MTJ', order: 5, arr: '21:55', dep: '21:57', dist: 561, day: 1, platform: '2' },
      { code: 'NDLS', order: 6, arr: '23:55', dep: '23:55', dist: 702, day: 1, platform: '1' }
    ]
  },
  {
    number: '12013',
    name: 'New Delhi - Amritsar Shatabdi Express',
    type: 'Shatabdi',
    source: 'NDLS',
    dest: 'ASR',
    dep: '16:30',
    arr: '22:45',
    duration: '6h 15m',
    days: 'Daily',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'NDLS', order: 1, arr: '16:30', dep: '16:30', dist: 0, day: 1, platform: '2' },
      { code: 'CDG', order: 2, arr: '19:30', dep: '19:35', dist: 245, day: 1, platform: '1' },
      { code: 'LDH', order: 3, arr: '20:48', dep: '20:50', dist: 329, day: 1, platform: '1' },
      { code: 'ASR', order: 4, arr: '22:45', dep: '22:45', dist: 448, day: 1, platform: '1' }
    ]
  },
  {
    number: '12014',
    name: 'Amritsar - New Delhi Shatabdi Express',
    type: 'Shatabdi',
    source: 'ASR',
    dest: 'NDLS',
    dep: '04:55',
    arr: '11:05',
    duration: '6h 10m',
    days: 'Daily',
    classes: 'EC,CC',
    rating: 4.8,
    multiplier: 1.6,
    classes_data: chairCar_EC,
    route: [
      { code: 'ASR', order: 1, arr: '04:55', dep: '04:55', dist: 0, day: 1, platform: '1' },
      { code: 'LDH', order: 2, arr: '06:50', dep: '06:53', dist: 119, day: 1, platform: '2' },
      { code: 'CDG', order: 3, arr: '08:05', dep: '08:10', dist: 203, day: 1, platform: '2' },
      { code: 'NDLS', order: 4, arr: '11:05', dep: '11:05', dist: 448, day: 1, platform: '2' }
    ]
  },
  {
    number: '22426',
    name: 'New Delhi - Lucknow Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'NDLS',
    dest: 'LKO',
    dep: '06:10',
    arr: '12:25',
    duration: '6h 15m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'NDLS', order: 1, arr: '06:10', dep: '06:10', dist: 0, day: 1, platform: '5' },
      { code: 'CNB', order: 2, arr: '10:05', dep: '10:08', dist: 440, day: 1, platform: '1' },
      { code: 'LKO', order: 3, arr: '12:25', dep: '12:25', dist: 512, day: 1, platform: '2' }
    ]
  },
  {
    number: '22425',
    name: 'Lucknow - New Delhi Vande Bharat Express',
    type: 'Vande Bharat',
    source: 'LKO',
    dest: 'NDLS',
    dep: '15:20',
    arr: '21:40',
    duration: '6h 20m',
    days: 'Mon,Tue,Wed,Thu,Fri,Sun',
    classes: 'CC,EC',
    rating: 4.9,
    multiplier: 1.8,
    classes_data: chairCar_EC,
    route: [
      { code: 'LKO', order: 1, arr: '15:20', dep: '15:20', dist: 0, day: 1, platform: '2' },
      { code: 'CNB', order: 2, arr: '16:45', dep: '16:48', dist: 72, day: 1, platform: '2' },
      { code: 'NDLS', order: 3, arr: '21:40', dep: '21:40', dist: 512, day: 1, platform: '5' }
    ]
  },
  {
    number: '22457',
    name: 'Anand Vihar - Dehradun Vande Bharat',
    type: 'Vande Bharat',
    source: 'ANVT',
    dest: 'DDN',
    dep: '17:50',
    arr: '22:35',
    duration: '4h 45m',
    days: 'Mon,Tue,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.8,
    multiplier: 1.7,
    classes_data: chairCar_EC,
    route: [
      { code: 'ANVT', order: 1, arr: '17:50', dep: '17:50', dist: 0, day: 1, platform: '1' },
      { code: 'DDN', order: 2, arr: '22:35', dep: '22:35', dist: 314, day: 1, platform: '2' }
    ]
  },
  {
    number: '22458',
    name: 'Dehradun - Anand Vihar Vande Bharat',
    type: 'Vande Bharat',
    source: 'DDN',
    dest: 'ANVT',
    dep: '07:00',
    arr: '11:45',
    duration: '4h 45m',
    days: 'Mon,Tue,Thu,Fri,Sat,Sun',
    classes: 'CC,EC',
    rating: 4.8,
    multiplier: 1.7,
    classes_data: chairCar_EC,
    route: [
      { code: 'DDN', order: 1, arr: '07:00', dep: '07:00', dist: 0, day: 1, platform: '2' },
      { code: 'ANVT', order: 2, arr: '11:45', dep: '11:45', dist: 314, day: 1, platform: '1' }
    ]
  },
  {
    number: '12951',
    name: 'Mumbai - New Delhi Rajdhani Express',
    type: 'Rajdhani',
    source: 'MMCT',
    dest: 'NDLS',
    dep: '17:00',
    arr: '08:32',
    duration: '15h 32m',
    days: 'Daily',
    classes: '1A,2A,3A',
    rating: 4.9,
    multiplier: 1.9,
    classes_data: rajdhaniClasses,
    route: [
      { code: 'MMCT', order: 1, arr: '17:00', dep: '17:00', dist: 0, day: 1, platform: '1' },
      { code: 'ADI', order: 2, arr: '22:45', dep: '22:50', dist: 491, day: 1, platform: '1' },
      { code: 'NDLS', order: 3, arr: '08:32', dep: '08:32', dist: 1386, day: 2, platform: '1' }
    ]
  },
  {
    number: '12952',
    name: 'New Delhi - Mumbai Central Rajdhani Express',
    type: 'Rajdhani',
    source: 'NDLS',
    dest: 'MMCT',
    dep: '16:55',
    arr: '08:35',
    duration: '15h 40m',
    days: 'Daily',
    classes: '1A,2A,3A',
    rating: 4.9,
    multiplier: 1.9,
    classes_data: rajdhaniClasses,
    route: [
      { code: 'NDLS', order: 1, arr: '16:55', dep: '16:55', dist: 0, day: 1, platform: '1' },
      { code: 'ADI', order: 2, arr: '02:30', dep: '02:35', dist: 895, day: 2, platform: '1' },
      { code: 'MMCT', order: 3, arr: '08:35', dep: '08:35', dist: 1386, day: 2, platform: '1' }
    ]
  },
  {
    number: '12555',
    name: 'Gorakhpur - New Delhi Gorakhdham Express',
    type: 'Superfast',
    source: 'GKP',
    dest: 'NDLS',
    dep: '16:35',
    arr: '05:15',
    duration: '12h 40m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.6,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'GKP', order: 1, arr: '16:35', dep: '16:35', dist: 0, day: 1, platform: '1' },
      { code: 'LKO', order: 2, arr: '21:30', dep: '21:40', dist: 279, day: 1, platform: '2' },
      { code: 'CNB', order: 3, arr: '23:15', dep: '23:20', dist: 351, day: 1, platform: '1' },
      { code: 'NDLS', order: 4, arr: '05:15', dep: '05:15', dist: 791, day: 2, platform: '4' }
    ]
  },
  {
    number: '12556',
    name: 'New Delhi - Gorakhpur Gorakhdham Express',
    type: 'Superfast',
    source: 'NDLS',
    dest: 'GKP',
    dep: '21:25',
    arr: '09:45',
    duration: '12h 20m',
    days: 'Daily',
    classes: '1A,2A,3A,SL',
    rating: 4.6,
    multiplier: 1.25,
    classes_data: standardAC_SL,
    route: [
      { code: 'NDLS', order: 1, arr: '21:25', dep: '21:25', dist: 0, day: 1, platform: '4' },
      { code: 'CNB', order: 2, arr: '03:15', dep: '03:20', dist: 440, day: 2, platform: '1' },
      { code: 'LKO', order: 3, arr: '04:55', dep: '05:05', dist: 512, day: 2, platform: '2' },
      { code: 'GKP', order: 4, arr: '09:45', dep: '09:45', dist: 791, day: 2, platform: '1' }
    ]
  },
  // =========================================================================
  // ADDITIONAL KEY CORRIDOR TRAINS (Chennai-Madurai & Coimbatore-Ernakulam)
  // =========================================================================
  {
    number: '20601',
    name: 'Chennai Central - Madurai AC Superfast Express',
    type: 'AC Superfast',
    source: 'MAS',
    dest: 'MDU',
    dep: '22:30',
    arr: '07:20',
    duration: '8h 50m',
    days: 'Mon,Wed,Fri',
    classes: '1A,2A,3A',
    rating: 4.8,
    multiplier: 1.4,
    classes_data: standardAC_SL,
    route: [
      { code: 'MAS', order: 1, arr: '22:30', dep: '22:30', dist: 0, day: 1, platform: '8' },
      { code: 'KPD', order: 2, arr: '23:58', dep: '00:01', dist: 130, day: 1, platform: '1' },
      { code: 'JTJ', order: 3, arr: '01:13', dep: '01:15', dist: 214, day: 2, platform: '3' },
      { code: 'SA', order: 4, arr: '02:40', dep: '02:45', dist: 334, day: 2, platform: '4' },
      { code: 'KRR', order: 5, arr: '03:53', dep: '03:55', dist: 419, day: 2, platform: '3' },
      { code: 'DG', order: 6, arr: '05:10', dep: '05:15', dist: 493, day: 2, platform: '2' },
      { code: 'MDU', order: 7, arr: '07:20', dep: '07:20', dist: 556, day: 2, platform: '1' }
    ]
  },
  {
    number: '20602',
    name: 'Madurai - Chennai Central AC Superfast Express',
    type: 'AC Superfast',
    source: 'MDU',
    dest: 'MAS',
    dep: '22:45',
    arr: '07:50',
    duration: '9h 05m',
    days: 'Tue,Thu,Sun',
    classes: '1A,2A,3A',
    rating: 4.8,
    multiplier: 1.4,
    classes_data: standardAC_SL,
    route: [
      { code: 'MDU', order: 1, arr: '22:45', dep: '22:45', dist: 0, day: 1, platform: '1' },
      { code: 'DG', order: 2, arr: '23:42', dep: '23:45', dist: 63, day: 1, platform: '3' },
      { code: 'KRR', order: 3, arr: '00:58', dep: '01:00', dist: 137, day: 2, platform: '2' },
      { code: 'SA', order: 4, arr: '02:12', dep: '02:15', dist: 222, day: 2, platform: '3' },
      { code: 'JTJ', order: 5, arr: '04:08', dep: '04:10', dist: 342, day: 2, platform: '2' },
      { code: 'KPD', order: 6, arr: '05:18', dep: '05:20', dist: 426, day: 2, platform: '2' },
      { code: 'MAS', order: 7, arr: '07:50', dep: '07:50', dist: 556, day: 2, platform: '8' }
    ]
  },
  {
    number: '16605',
    name: 'Ernad Express (Coimbatore - Ernakulam - Thiruvananthapuram)',
    type: 'Express',
    source: 'CBE',
    dest: 'TVC',
    dep: '06:45',
    arr: '14:35',
    duration: '7h 50m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'CBE', order: 1, arr: '06:45', dep: '06:45', dist: 0, day: 1, platform: '3' },
      { code: 'PGT', order: 2, arr: '07:42', dep: '07:45', dist: 56, day: 1, platform: '2' },
      { code: 'SRR', order: 3, arr: '08:35', dep: '08:40', dist: 100, day: 1, platform: '4' },
      { code: 'TCR', order: 4, arr: '09:12', dep: '09:15', dist: 133, day: 1, platform: '1' },
      { code: 'AWY', order: 5, arr: '10:05', dep: '10:07', dist: 188, day: 1, platform: '1' },
      { code: 'ERN', order: 6, arr: '10:28', dep: '10:30', dist: 205, day: 1, platform: '2' },
      { code: 'ERS', order: 7, arr: '10:45', dep: '10:50', dist: 208, day: 1, platform: '3' },
      { code: 'ALLP', order: 8, arr: '11:43', dep: '11:45', dist: 265, day: 1, platform: '1' },
      { code: 'KYJ', order: 9, arr: '12:28', dep: '12:30', dist: 308, day: 1, platform: '2' },
      { code: 'QLN', order: 10, arr: '13:12', dep: '13:15', dist: 349, day: 1, platform: '2' },
      { code: 'TVC', order: 11, arr: '14:35', dep: '14:35', dist: 414, day: 1, platform: '3' }
    ]
  },
  {
    number: '16606',
    name: 'Ernad Express (Thiruvananthapuram - Ernakulam - Coimbatore)',
    type: 'Express',
    source: 'TVC',
    dest: 'CBE',
    dep: '03:35',
    arr: '11:15',
    duration: '7h 40m',
    days: 'Daily',
    classes: 'CC,2S',
    rating: 4.6,
    multiplier: 1.15,
    classes_data: intercity_CC_2S,
    route: [
      { code: 'TVC', order: 1, arr: '03:35', dep: '03:35', dist: 0, day: 1, platform: '1' },
      { code: 'QLN', order: 2, arr: '04:30', dep: '04:33', dist: 65, day: 1, platform: '2' },
      { code: 'KYJ', order: 3, arr: '05:12', dep: '05:14', dist: 106, day: 1, platform: '1' },
      { code: 'ALLP', order: 4, arr: '05:52', dep: '05:55', dist: 149, day: 1, platform: '1' },
      { code: 'ERS', order: 5, arr: '06:50', dep: '06:55', dist: 206, day: 1, platform: '4' },
      { code: 'ERN', order: 6, arr: '07:05', dep: '07:07', dist: 209, day: 1, platform: '1' },
      { code: 'AWY', order: 7, arr: '07:28', dep: '07:30', dist: 226, day: 1, platform: '1' },
      { code: 'TCR', order: 8, arr: '08:15', dep: '08:18', dist: 281, day: 1, platform: '2' },
      { code: 'SRR', order: 9, arr: '09:05', dep: '09:10', dist: 314, day: 1, platform: '3' },
      { code: 'PGT', order: 10, arr: '09:55', dep: '10:00', dist: 358, day: 1, platform: '1' },
      { code: 'CBE', order: 11, arr: '11:15', dep: '11:15', dist: 414, day: 1, platform: '4' }
    ]
  },
  {
    number: '16187',
    name: 'Tea Garden Superfast Express (Erode - Coimbatore - Ernakulam)',
    type: 'Superfast',
    source: 'ED',
    dest: 'ERS',
    dep: '23:05',
    arr: '06:45',
    duration: '7h 40m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: superfastStandard,
    route: [
      { code: 'ED', order: 1, arr: '23:05', dep: '23:05', dist: 0, day: 1, platform: '3' },
      { code: 'TUP', order: 2, arr: '23:48', dep: '23:50', dist: 50, day: 1, platform: '2' },
      { code: 'CBE', order: 3, arr: '01:10', dep: '01:15', dist: 101, day: 2, platform: '2' },
      { code: 'PGT', order: 4, arr: '02:22', dep: '02:25', dist: 157, day: 2, platform: '2' },
      { code: 'TCR', order: 5, arr: '04:02', dep: '04:05', dist: 232, day: 2, platform: '1' },
      { code: 'AWY', order: 6, arr: '05:13', dep: '05:15', dist: 287, day: 2, platform: '1' },
      { code: 'ERN', order: 7, arr: '05:40', dep: '05:42', dist: 304, day: 2, platform: '2' },
      { code: 'ERS', order: 8, arr: '06:45', dep: '06:45', dist: 307, day: 2, platform: '4' }
    ]
  },
  {
    number: '16188',
    name: 'Tea Garden Superfast Express (Ernakulam - Coimbatore - Erode)',
    type: 'Superfast',
    source: 'ERS',
    dest: 'ED',
    dep: '22:25',
    arr: '05:10',
    duration: '6h 45m',
    days: 'Daily',
    classes: '2A,3A,SL',
    rating: 4.7,
    multiplier: 1.25,
    classes_data: superfastStandard,
    route: [
      { code: 'ERS', order: 1, arr: '22:25', dep: '22:25', dist: 0, day: 1, platform: '4' },
      { code: 'ERN', order: 2, arr: '22:38', dep: '22:40', dist: 3, day: 1, platform: '1' },
      { code: 'AWY', order: 3, arr: '23:03', dep: '23:05', dist: 20, day: 1, platform: '1' },
      { code: 'TCR', order: 4, arr: '23:57', dep: '00:01', dist: 75, day: 2, platform: '2' },
      { code: 'PGT', order: 5, arr: '01:37', dep: '01:40', dist: 150, day: 2, platform: '1' },
      { code: 'CBE', order: 6, arr: '03:07', dep: '03:10', dist: 206, day: 2, platform: '3' },
      { code: 'TUP', order: 7, arr: '03:53', dep: '03:55', dist: 257, day: 2, platform: '1' },
      { code: 'ED', order: 8, arr: '05:10', dep: '05:10', dist: 307, day: 2, platform: '1' }
    ]
  }
];

async function seedMasterRailwayNetwork() {
  console.log('Seeding Master Indian Railway Network...');

  // 1. Insert/Update all Stations
  for (const s of stationsData) {
    const existing = await get('SELECT id FROM stations WHERE code = ?', [s.code]);
    if (existing) {
      await run(`
        UPDATE stations
        SET name = ?, city = ?, state = ?, platform_count = ?, lat = ?, lng = ?
        WHERE code = ?
      `, [s.name, s.city, s.state, s.platform_count, s.lat, s.lng, s.code]);
    } else {
      await run(`
        INSERT INTO stations (code, name, city, state, platform_count, lat, lng)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [s.code, s.name, s.city, s.state, s.platform_count, s.lat, s.lng]);
    }
  }
  console.log(`✓ Synchronized ${stationsData.length} stations.`);

  // 2. Insert/Update Trains, Routes, and Train Classes
  let trainCount = 0;
  let routeCount = 0;

  for (const t of trainsDataset) {
    let trainId;
    const existing = await get('SELECT id FROM trains WHERE train_number = ?', [t.number]);

    if (existing) {
      trainId = existing.id;
      await run(`
        UPDATE trains
        SET train_name = ?, train_type = ?, source_code = ?, dest_code = ?,
            departure_time = ?, arrival_time = ?, duration = ?, running_days = ?,
            classes = ?, rating = ?, base_fare_multiplier = ?
        WHERE id = ?
      `, [t.name, t.type, t.source, t.dest, t.dep, t.arr, t.duration, t.days, t.classes, t.rating, t.multiplier, trainId]);
    } else {
      const insRes = await run(`
        INSERT INTO trains (train_number, train_name, train_type, source_code, dest_code, departure_time, arrival_time, duration, running_days, classes, rating, base_fare_multiplier)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [t.number, t.name, t.type, t.source, t.dest, t.dep, t.arr, t.duration, t.days, t.classes, t.rating, t.multiplier]);
      trainId = insRes.id;
    }

    // Refresh Routes for this train
    await run('DELETE FROM routes WHERE train_id = ?', [trainId]);
    for (const r of t.route) {
      await run(`
        INSERT INTO routes (train_id, station_code, station_order, arrival_time, departure_time, distance_km, day_number, platform)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [trainId, r.code, r.order, r.arr, r.dep, r.dist, r.day, r.platform || '1']);
      routeCount++;
    }

    // Refresh Classes
    await run('DELETE FROM train_classes WHERE train_id = ?', [trainId]);
    for (const c of t.classes_data) {
      await run(`
        INSERT INTO train_classes (train_id, class_code, class_name, total_seats, available_seats, base_fare)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [trainId, c.code, c.name, c.total, c.avail, c.fare]);
    }

    // Upsert Train Tracking
    await run(`
      INSERT OR REPLACE INTO train_tracking (train_id, train_number, current_station_code, next_station_code, current_lat, current_lng, speed_kmh, delay_minutes, status, journey_start_time)
      VALUES (?, ?, ?, ?, ?, ?, 80, 0, 'ON_TIME', datetime('now', '-30 minutes'))
    `, [trainId, t.number, t.route[0].code, t.route[1] ? t.route[1].code : t.route[0].code, 13.0827, 80.2707]);

    trainCount++;
  }

  console.log(`✓ Master Network Seeded: ${trainCount} trains and ${routeCount} station route segments!`);
}

if (require.main === module) {
  seedMasterRailwayNetwork().then(() => {
    console.log('Seeding finished successfully.');
    process.exit(0);
  }).catch((err) => {
    console.error('Seeding error:', err);
    process.exit(1);
  });
}

module.exports = { seedMasterRailwayNetwork };
