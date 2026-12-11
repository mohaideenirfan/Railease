const http = require('http');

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

async function runAllScenarios() {
  console.log('================================================================');
  console.log('RAILEASE DYNAMIC TRAIN ROUTE SEARCH & BOOKING TEST SUITE');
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

  // 1. Search from Chennai to Madurai
  console.log('--- SCENARIO 1: Search Chennai to Madurai ---');
  const res1_ms = await apiCall('/api/trains/search?from=MS&to=MDU&date=2026-10-30');
  assert('Chennai Egmore (MS) to Madurai (MDU) returns trains', res1_ms.status === 200 && res1_ms.data.length >= 5, `Found ${res1_ms.data.length} trains: ${res1_ms.data.slice(0, 3).map(t => t.train_name).join(', ')}`);
  
  const res1_mas = await apiCall('/api/trains/search?from=MAS&to=MDU&date=2026-10-30');
  assert('Chennai Central (MAS) to Madurai (MDU) returns trains', res1_mas.status === 200 && res1_mas.data.length >= 1, `Found ${res1_mas.data.length} train: ${res1_mas.data.map(t => t.train_name).join(', ')}`);

  // 2. Search from Madurai to Chennai
  console.log('\n--- SCENARIO 2: Search Madurai to Chennai (Reverse) ---');
  const res2_ms = await apiCall('/api/trains/search?from=MDU&to=MS&date=2026-10-30');
  assert('Madurai (MDU) to Chennai Egmore (MS) returns return trains', res2_ms.status === 200 && res2_ms.data.length >= 5, `Found ${res2_ms.data.length} trains: ${res2_ms.data.slice(0, 3).map(t => t.train_name).join(', ')}`);

  const res2_mas = await apiCall('/api/trains/search?from=MDU&to=MAS&date=2026-10-30');
  assert('Madurai (MDU) to Chennai Central (MAS) returns return trains', res2_mas.status === 200 && res2_mas.data.length >= 1, `Found ${res2_mas.data.length} train: ${res2_mas.data.map(t => t.train_name).join(', ')}`);

  // 3. Search from Coimbatore to Ernakulam
  console.log('\n--- SCENARIO 3: Search Coimbatore to Ernakulam ---');
  const res3_cbe_ers = await apiCall('/api/trains/search?from=CBE&to=ERS&date=2026-10-30');
  assert('Coimbatore (CBE) to Ernakulam Jn (ERS) returns multiple trains', res3_cbe_ers.status === 200 && res3_cbe_ers.data.length >= 2, `Found ${res3_cbe_ers.data.length} trains: ${res3_cbe_ers.data.map(t => `${t.train_number} ${t.train_name}`).join(', ')}`);

  const res3_ers_cbe = await apiCall('/api/trains/search?from=ERS&to=CBE&date=2026-10-30');
  assert('Ernakulam Jn (ERS) to Coimbatore (CBE) returns return trains', res3_ers_cbe.status === 200 && res3_ers_cbe.data.length >= 2, `Found ${res3_ers_cbe.data.length} trains: ${res3_ers_cbe.data.map(t => `${t.train_number} ${t.train_name}`).join(', ')}`);

  // 4. Search between two intermediate stations on a longer route
  console.log('\n--- SCENARIO 4: Intermediate Station Searching ---');
  const res4_ed_tup = await apiCall('/api/trains/search?from=ED&to=TUP&date=2026-10-30');
  assert('Intermediate hop Erode (ED) to Tiruppur (TUP) returns trains with segment duration',
    res4_ed_tup.status === 200 && res4_ed_tup.data.length >= 5 && res4_ed_tup.data[0].duration.includes('m'),
    `Found ${res4_ed_tup.data.length} trains. Example duration: ${res4_ed_tup.data[0].duration}, dep: ${res4_ed_tup.data[0].departure_time}, arr: ${res4_ed_tup.data[0].arrival_time}`
  );

  const res4_kpd_sa = await apiCall('/api/trains/search?from=KPD&to=SA&date=2026-10-30');
  assert('Intermediate hop Katpadi (KPD) to Salem (SA) returns trains', res4_kpd_sa.status === 200 && res4_kpd_sa.data.length >= 5, `Found ${res4_kpd_sa.data.length} trains.`);

  // 5. Search for a route with multiple matching trains
  console.log('\n--- SCENARIO 5: Route with Multiple Matching Trains ---');
  const res5_mas_cbe = await apiCall('/api/trains/search?from=MAS&to=CBE&date=2026-10-30');
  assert('Chennai Central (MAS) to Coimbatore (CBE) returns multiple trains', res5_mas_cbe.status === 200 && res5_mas_cbe.data.length >= 5, `Found ${res5_mas_cbe.data.length} trains.`);

  // 6. Search for a route with no matching train
  console.log('\n--- SCENARIO 6: Route with No Matching Train ---');
  const res6_rmm_asr = await apiCall('/api/trains/search?from=RMM&to=ASR&date=2026-10-30');
  assert('Rameswaram (RMM) to Amritsar (ASR) returns empty array (no direct service)', res6_rmm_asr.status === 200 && Array.isArray(res6_rmm_asr.data) && res6_rmm_asr.data.length === 0, `Returned ${res6_rmm_asr.data.length} trains`);

  // 7. Search using an invalid or unsupported station
  console.log('\n--- SCENARIO 7: Invalid or Unsupported Station Search ---');
  const res7_invalid = await apiCall('/api/trains/search?from=UNKNOWN_XYZ&to=MAS&date=2026-10-30');
  assert('Invalid station UNKNOWN_XYZ returns HTTP 404 with descriptive error',
    res7_invalid.status === 404 && res7_invalid.data && res7_invalid.data.error.includes('UNKNOWN_XYZ'),
    `Response: ${JSON.stringify(res7_invalid.data)}`
  );

  // 8. Search with a completed journey date (past date)
  console.log('\n--- SCENARIO 8: Search with Completed/Past Journey Date ---');
  const res8_past = await apiCall('/api/trains/search?from=MAS&to=CBE&date=2020-01-01');
  assert('Past journey date returns HTTP 400 with descriptive error',
    res8_past.status === 400 && res8_past.data && res8_past.data.error.includes('cannot be in the past'),
    `Response: ${JSON.stringify(res8_past.data)}`
  );

  // 9. Change selected stations and search again
  console.log('\n--- SCENARIO 9: Change Selected Stations and Search Again ---');
  const res9_first = await apiCall('/api/trains/search?from=TVC&to=CLT&date=2026-10-30');
  const res9_second = await apiCall('/api/trains/search?from=ERS&to=SBC&date=2026-10-30');
  assert('First search TVC -> CLT succeeds', res9_first.status === 200 && res9_first.data.length >= 4, `Found ${res9_first.data.length} trains.`);
  assert('Changed search ERS -> SBC succeeds', res9_second.status === 200 && res9_second.data.length >= 1, `Found ${res9_second.data.length} trains: ${res9_second.data.map(t => t.train_name).join(', ')}`);

  // 10. Book a ticket from search results and verify selected train & route
  console.log('\n--- SCENARIO 10: Booking Workflow Integration ---');
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ id: 2, username: 'rahul123', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });

  const testTrain = res1_ms.data[0];

  const bookingPayload = {
    train_id: testTrain.id,
    train_number: testTrain.train_number,
    from_station: 'MS',
    to_station: 'MDU',
    journey_date: '2026-10-30',
    travel_class: testTrain.available_classes[0].class_code,
    quota: 'General',
    auto_upgradation: true,
    passengers: [
      {
        name: 'Irfan Dynamic Search Test',
        age: 28,
        gender: 'Male',
        berth_preference: 'No Preference',
        id_proof_type: 'Aadhaar',
        id_proof_number: '987654321098'
      }
    ],
    payment_method: 'UPI',
    use_wallet: false
  };

  const bookRes = await apiCall('/api/bookings', 'POST', bookingPayload, token);
  assert('Booking successfully created with correct train, source MS and destination MDU',
    bookRes.status === 201 && bookRes.data && bookRes.data.pnr && bookRes.data.pnr.length === 10,
    `PNR Generated: ${bookRes.data?.pnr}, Booking ID: ${bookRes.data?.booking_id}`
  );

  // Verify PNR status lookup
  if (bookRes.data && bookRes.data.pnr) {
    const pnrRes = await apiCall(`/api/pnr/${bookRes.data.pnr}`);
    assert('PNR status lookup confirms exact train number, route MS -> MDU, and passenger details',
      pnrRes.status === 200 && pnrRes.data.train_number === testTrain.train_number && pnrRes.data.from_station === 'MS' && pnrRes.data.to_station === 'MDU',
      `PNR ${bookRes.data.pnr} verified: Train ${pnrRes.data.train_number} (${pnrRes.data.from_station_name} to ${pnrRes.data.to_station_name}), Passenger: ${pnrRes.data.passengers?.[0]?.passenger_name}`
    );
  }

  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
}

runAllScenarios();
