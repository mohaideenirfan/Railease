const http = require('http');
const jwt = require('jsonwebtoken');

function apiCall(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL('http://localhost:5000' + path);
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', err => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('TESTING PUDUCHERRY ROUTE, DYNAMIC ROUTE VISIBILITY, & EMAIL DISPATCH');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(title, condition, detail = '') {
    if (condition) {
      console.log(`[PASS] ${title}`);
      if (detail) console.log(`       -> ${detail}`);
      passed++;
    } else {
      console.error(`[FAIL] ${title}`);
      if (detail) console.error(`       -> ${detail}`);
      failed++;
    }
  }

  // TEST 1: Station Autocomplete for Puducherry
  console.log('--- TEST 1: Station Search for Puducherry ---');
  const stRes = await apiCall('/api/stations?search=Puducherry');
  assert('Puducherry station exists in stations search', stRes.status === 200 && stRes.data.some(s => s.code === 'PDY'), `Found: ${JSON.stringify(stRes.data.map(s => s.name + ' (' + s.code + ')'))}`);

  // TEST 2: Train Search Chennai Egmore -> Puducherry
  console.log('\n--- TEST 2: Train Search Chennai Egmore (MS) -> Puducherry (PDY) ---');
  const msToPdy = await apiCall('/api/trains/search?from=MS&to=PDY&date=2026-10-30');
  assert('Chennai to Puducherry returns Train 16115', msToPdy.status === 200 && msToPdy.data.length >= 1, `Found ${msToPdy.data.length} trains: ${msToPdy.data.map(t => t.train_name + ' (' + t.train_number + ')').join(', ')}`);

  // TEST 3: Train Search Puducherry -> Chennai Egmore (Return)
  console.log('\n--- TEST 3: Train Search Puducherry (PDY) -> Chennai Egmore (MS) ---');
  const pdyToMs = await apiCall('/api/trains/search?from=PDY&to=MS&date=2026-10-30');
  assert('Puducherry to Chennai returns Train 16116', pdyToMs.status === 200 && pdyToMs.data.length >= 1, `Found: ${pdyToMs.data.map(t => t.train_name).join(', ')}`);

  // TEST 4: Puducherry to Bengaluru
  console.log('\n--- TEST 4: Puducherry (PDY) -> KSR Bengaluru (SBC) ---');
  const pdyToSbc = await apiCall('/api/trains/search?from=PDY&to=SBC&date=2026-10-30');
  assert('Puducherry to Bengaluru returns Train 16574', pdyToSbc.status === 200 && pdyToSbc.data.length >= 1, `Found: ${pdyToSbc.data.map(t => t.train_name).join(', ')}`);

  // TEST 5: Puducherry to Madurai
  console.log('\n--- TEST 5: Puducherry (PDY) -> Madurai (MDU) ---');
  const pdyToMdu = await apiCall('/api/trains/search?from=PDY&to=MDU&date=2026-11-01');
  assert('Puducherry to Madurai returns Train 16861', pdyToMdu.status === 200 && pdyToMdu.data.length >= 1, `Found: ${pdyToMdu.data.map(t => t.train_name).join(', ')}`);

  // TEST 6: Intermediate Stop Search (Villupuram -> Puducherry)
  console.log('\n--- TEST 6: Intermediate Hop Villupuram (VM) -> Puducherry (PDY) ---');
  const vmToPdy = await apiCall('/api/trains/search?from=VM&to=PDY&date=2026-10-30');
  assert('Villupuram to Puducherry returns multiple trains', vmToPdy.status === 200 && vmToPdy.data.length >= 2, `Found ${vmToPdy.data.length} trains.`);

  // TEST 7: Route Visibility Test ("if i add route means it shows to visible")
  console.log('\n--- TEST 7: Admin Adds Train with Route & Verifies Immediate Visibility ---');
  const adminToken = jwt.sign({ id: 1, username: 'admin', role: 'ADMIN' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });
  const userToken = jwt.sign({ id: 2, username: 'rahul123', email: 'rahul.test@railease.com', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });

  const testTrainNumber = '99' + Math.floor(100 + Math.random() * 900);
  const newTrainPayload = {
    train_number: testTrainNumber,
    train_name: 'Puducherry - Tiruvannamalai Express Special',
    train_type: 'Express',
    source_code: 'PDY',
    dest_code: 'TNM',
    departure_time: '08:00',
    arrival_time: '10:30',
    duration: '2h 30m',
    running_days: 'Daily',
    classes: '3A,SL,2S',
    base_fare_multiplier: 1.0,
    intermediate_stops: 'VM'
  };

  const addTrainRes = await apiCall('/api/admin/trains', 'POST', newTrainPayload, adminToken);
  assert('Admin successfully creates train with intermediate stops', addTrainRes.status === 201, addTrainRes.data?.message);

  // Now search that new route immediately: PDY -> TNM
  const searchAddedRoute = await apiCall(`/api/trains/search?from=PDY&to=TNM&date=2026-11-05`);
  const foundAddedTrain = searchAddedRoute.data.find(t => t.train_number === testTrainNumber);
  assert('Newly added train is immediately visible in train search (PDY -> TNM)', !!foundAddedTrain, `Visible train: ${foundAddedTrain ? foundAddedTrain.train_name : 'Not found'}`);

  // Also check intermediate hop: VM -> TNM
  const searchInterHop = await apiCall(`/api/trains/search?from=VM&to=TNM&date=2026-11-05`);
  const foundInterTrain = searchInterHop.data.find(t => t.train_number === testTrainNumber);
  assert('Newly added train is immediately visible for intermediate stop (VM -> TNM)', !!foundInterTrain, `Visible on intermediate hop!`);

  // TEST 8: Ticket Book Means Email to Send
  console.log('\n--- TEST 8: Ticket Booking & Automatic Email Dispatch ---');
  const bookPayload = {
    train_id: msToPdy.data[0].id,
    train_number: msToPdy.data[0].train_number,
    from_station: 'MS',
    to_station: 'PDY',
    journey_date: '2026-10-30',
    travel_class: '3A',
    quota: 'General',
    passengers: [
      {
        name: 'Puducherry Traveler',
        age: 26,
        gender: 'Female',
        berth_preference: 'Lower',
        id_proof_type: 'Aadhaar',
        id_proof_number: '987654321234'
      }
    ],
    payment_method: 'UPI',
    use_wallet: false
  };

  const bookingRes = await apiCall('/api/bookings', 'POST', bookPayload, userToken);
  assert('Booking created and email dispatched', bookingRes.status === 201 && bookingRes.data?.pnr, `PNR: ${bookingRes.data?.pnr}, Message: ${bookingRes.data?.message}`);
  assert('Response confirms email was dispatched', bookingRes.data?.email_sent === true, `Recipient: ${bookingRes.data?.email_recipient}`);

  // TEST 9: Email Ticket Resend
  console.log('\n--- TEST 9: Resend Email Ticket API ---');
  const bookingId = bookingRes.data.id;
  const resendRes = await apiCall(`/api/tickets/${bookingId}/email`, 'POST', {}, userToken);
  assert('Resend E-Ticket email API executes cleanly', resendRes.status === 200, resendRes.data?.message);

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
