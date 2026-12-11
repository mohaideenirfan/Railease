const http = require('http');

function apiGet(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:5000${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

function apiPost(path, body, token) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const req = http.request(`http://localhost:5000${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('TESTING DYNAMIC SEAT AVAILABILITY BY DATE & TRAIN');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Search MAS to CBE on Date 1: 2026-10-28 (tomorrow)
  const date1 = '2026-10-28';
  const res1 = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date1}`);
  assert(res1.status === 200 && res1.body.length >= 2, `Search MAS to CBE on ${date1} returned ${res1.body.length} trains.`);

  // Verify that different trains have DIFFERENT availability on the same date
  const trainsD1 = res1.body;
  const train1 = trainsD1[0];
  const train2 = trainsD1[1];
  console.log(`\nTrain 1: ${train1.train_name} (${train1.train_number})`);
  console.log('Classes on ' + date1 + ':', train1.available_classes.map(c => `${c.class_code}: ${c.available_seats} seats (${c.status_badge})`).join(', '));
  console.log(`Train 2: ${train2.train_name} (${train2.train_number})`);
  console.log('Classes on ' + date1 + ':', train2.available_classes.map(c => `${c.class_code}: ${c.available_seats} seats (${c.status_badge})`).join(', '));

  // Check that not all trains have the exact same availability
  const t1_avail = train1.available_classes.map(c => c.available_seats).join('-');
  const t2_avail = train2.available_classes.map(c => c.available_seats).join('-');
  assert(t1_avail !== t2_avail, 'Different trains have distinct availability profiles on the same date.');

  // 2. Search same route on Date 2: 2026-11-20 (3 weeks out)
  const date2 = '2026-11-20';
  const res2 = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date2}`);
  const trainsD2 = res2.body;
  const t1_on_d2 = trainsD2.find(t => t.id === train1.id);
  console.log(`\nTrain 1 on Date 2 (${date2}):`);
  console.log('Classes on ' + date2 + ':', t1_on_d2.available_classes.map(c => `${c.class_code}: ${c.available_seats} seats (${c.status_badge})`).join(', '));

  const t1_d1_seats = train1.available_classes.map(c => c.available_seats).join('-');
  const t1_d2_seats = t1_on_d2.available_classes.map(c => c.available_seats).join('-');
  assert(t1_d1_seats !== t1_d2_seats, `Availability for ${train1.train_name} changes when journey date changes (${date1} vs ${date2}).`);

  // 3. Search same route on Date 3: 2027-04-15 (6 months out)
  const date3 = '2027-04-15';
  const res3 = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date3}`);
  const trainsD3 = res3.body;
  const t1_on_d3 = trainsD3.find(t => t.id === train1.id);
  console.log(`\nTrain 1 on Date 3 (${date3}):`);
  console.log('Classes on ' + date3 + ':', t1_on_d3.available_classes.map(c => `${c.class_code}: ${c.available_seats} seats (${c.status_badge})`).join(', '));

  const t1_d3_seats = t1_on_d3.available_classes.map(c => c.available_seats).join('-');
  assert(t1_d2_seats !== t1_d3_seats, `Availability for ${train1.train_name} changes again for advance booking date (${date3}).`);

  // 4. Test Booking Decrement on Date-Specific Availability
  console.log('\n--- Testing Date-Specific Booking Decrement & Cancellation ---');
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ id: 2, username: 'rahul123', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });

  if (token) {
    const classToBook = train1.available_classes[0].class_code;
    const initialSeatsD1 = train1.available_classes[0].available_seats;
    const initialSeatsD2 = t1_on_d2.available_classes.find(c => c.class_code === classToBook).available_seats;

    console.log(`Initial seats in ${classToBook} on ${date1}: ${initialSeatsD1}`);
    console.log(`Initial seats in ${classToBook} on ${date2}: ${initialSeatsD2}`);

    const bookingRes = await apiPost('/api/bookings', {
      train_id: train1.id,
      from_station: 'MAS',
      to_station: 'CBE',
      journey_date: date1,
      quota: 'General',
      travel_class: classToBook,
      passengers: [
        {
          name: 'Dynamic Date Tester',
          age: 28,
          gender: 'Male',
          berth_preference: 'No Preference',
          id_proof_type: 'Aadhaar',
          id_proof_number: '987654321099'
        }
      ]
    }, token);

    assert(bookingRes.status === 201, `Booking created successfully on ${date1} (PNR: ${bookingRes.body.booking?.pnr}).`);

    // Verify seats on Date 1 decreased by 1
    const verifyD1 = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date1}`);
    const updatedT1_D1 = verifyD1.body.find(t => t.id === train1.id);
    const updatedSeatsD1 = updatedT1_D1.available_classes.find(c => c.class_code === classToBook).available_seats;
    assert(updatedSeatsD1 === initialSeatsD1 - 1, `Seat count on ${date1} decreased from ${initialSeatsD1} to ${updatedSeatsD1}.`);

    // Verify seats on Date 2 remained UNCHANGED
    const verifyD2 = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date2}`);
    const updatedT1_D2 = verifyD2.body.find(t => t.id === train1.id);
    const updatedSeatsD2 = updatedT1_D2.available_classes.find(c => c.class_code === classToBook).available_seats;
    assert(updatedSeatsD2 === initialSeatsD2, `Seat count on ${date2} remained exactly ${initialSeatsD2} (unaffected by booking on ${date1}).`);

    // Cancel booking and verify restoration
    const bookingId = bookingRes.body.id || bookingRes.body.booking_id;
    const cancelRes = await apiPost(`/api/bookings/${bookingId}/cancel`, {}, token);
    assert(cancelRes.status === 200, `Booking ${bookingId} cancelled successfully.`);

    const verifyD1AfterCancel = await apiGet(`/api/trains/search?from=MAS&to=CBE&date=${date1}`);
    const restoredT1_D1 = verifyD1AfterCancel.body.find(t => t.id === train1.id);
    const restoredSeatsD1 = restoredT1_D1.available_classes.find(c => c.class_code === classToBook).available_seats;
    assert(restoredSeatsD1 === initialSeatsD1, `Seat count on ${date1} was restored back to ${initialSeatsD1}.`);
  } else {
    console.log('Skipping booking API test (auth token not available).');
  }

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
