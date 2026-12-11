const http = require('http');
const { getBookingWindow, validateJourneyDate } = require('./src/utils/dateValidator');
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

function formatDate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function runDateTests() {
  console.log('================================================================');
  console.log('RAILEASE 12-MONTH ADVANCE BOOKING PERIOD VERIFICATION TEST SUITE');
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

  const now = new Date();
  const { minDateStr, maxDateStr } = getBookingWindow(now);
  console.log(`Current System Base Date: ${minDateStr}`);
  console.log(`Calculated 12-Month Limit Date: ${maxDateStr}\n`);

  // 1. Today's date — allowed
  const res1 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${minDateStr}`);
  assert("Scenario 1: Today's date is allowed",
    res1.status === 200 && Array.isArray(res1.data) && res1.data.length > 0,
    `Status ${res1.status}, returned ${res1.data.length} trains.`
  );

  // 2. Tomorrow's date — allowed
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatDate(tomorrow);
  const res2 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${tomorrowStr}`);
  assert("Scenario 2: Tomorrow's date is allowed",
    res2.status === 200 && Array.isArray(res2.data) && res2.data.length > 0,
    `Date: ${tomorrowStr}, Status ${res2.status}, found ${res2.data.length} trains.`
  );

  // 3. A date six months from today — allowed
  const sixMonths = new Date(now);
  sixMonths.setMonth(sixMonths.getMonth() + 6);
  const sixMonthsStr = formatDate(sixMonths);
  const res3 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${sixMonthsStr}`);
  assert("Scenario 3: Date 6 months from today is allowed",
    res3.status === 200 && Array.isArray(res3.data),
    `Date: ${sixMonthsStr}, Status ${res3.status}`
  );

  // 4. The exact date 12 months from today — allowed
  const res4 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${maxDateStr}`);
  assert("Scenario 4: The exact date 12 months from today is allowed",
    res4.status === 200 && Array.isArray(res4.data),
    `Boundary Date: ${maxDateStr}, Status: ${res4.status}`
  );

  // 5. A date one day beyond the 12-month limit — rejected
  const beyondMax = new Date(now);
  beyondMax.setFullYear(beyondMax.getFullYear() + 1);
  beyondMax.setDate(beyondMax.getDate() + 1);
  const beyondMaxStr = formatDate(beyondMax);
  const res5 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${beyondMaxStr}`);
  assert("Scenario 5: Date 1 day beyond 12-month limit is rejected (HTTP 400)",
    res5.status === 400 && res5.data?.error?.includes('12 months'),
    `Tested ${beyondMaxStr} -> Response: "${res5.data?.error}"`
  );

  // 6. Yesterday's date — rejected
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);
  const res6 = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=${yesterdayStr}`);
  assert("Scenario 6: Yesterday's date is rejected (HTTP 400)",
    res6.status === 400 && res6.data?.error?.includes('cannot be in the past'),
    `Tested ${yesterdayStr} -> Response: "${res6.data?.error}"`
  );

  // 7. Manually entering an invalid date format / garbage — rejected
  const res7_format = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=2026-99-99`);
  const res7_garbage = await apiCall(`/api/trains/search?from=MAS&to=CBE&date=invalid_date`);
  assert("Scenario 7: Manually entered invalid date formats are rejected",
    res7_format.status === 400 && res7_garbage.status === 400,
    `Tested 2026-99-99 and invalid_date -> Both returned HTTP 400 with validation errors`
  );

  // 8. Booking API rejects date beyond 12-month limit
  console.log('\n--- Scenario 8: Backend Security on /api/bookings ---');
  const token = jwt.sign({ id: 2, username: 'rahul123', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });
  const bookBeyondRes = await apiCall('/api/bookings', 'POST', {
    train_id: 1,
    from_station: 'MAS',
    to_station: 'CBE',
    journey_date: beyondMaxStr,
    travel_class: '3A',
    quota: 'General',
    passengers: [{ name: 'Test Traveler', age: 30, gender: 'Male', id_proof_type: 'Aadhaar', id_proof_number: '123456789012' }]
  }, token);
  assert("Scenario 8: Booking creation beyond 12 months is rejected by API security",
    bookBeyondRes.status === 400 && bookBeyondRes.data?.error?.includes('12 months'),
    `Status ${bookBeyondRes.status}, Error: "${bookBeyondRes.data?.error}"`
  );

  // 9. Booking creation in the past is rejected by API security
  const bookPastRes = await apiCall('/api/bookings', 'POST', {
    train_id: 1,
    from_station: 'MAS',
    to_station: 'CBE',
    journey_date: yesterdayStr,
    travel_class: '3A',
    quota: 'General',
    passengers: [{ name: 'Test Traveler', age: 30, gender: 'Male', id_proof_type: 'Aadhaar', id_proof_number: '123456789012' }]
  }, token);
  assert("Scenario 9: Booking creation in the past is rejected by API security",
    bookPastRes.status === 400 && bookPastRes.data?.error?.includes('cannot be in the past'),
    `Status ${bookPastRes.status}, Error: "${bookPastRes.data?.error}"`
  );

  // 10. Dynamic calculation on simulated future date (no hardcoded year)
  console.log('\n--- Scenario 10: Dynamic Calculation with Changing System Dates ---');
  const simulatedFutureDate = new Date(2035, 5, 15); // June 15, 2035
  const simulatedWindow = getBookingWindow(simulatedFutureDate);
  const leapYearDate = new Date(2028, 1, 29); // Feb 29, 2028 (Leap Year)
  const leapWindow = getBookingWindow(leapYearDate);

  assert("Scenario 10a: Future system dates (2035) calculate limits dynamically without hardcoding",
    simulatedWindow.minDateStr === '2035-06-15' && simulatedWindow.maxDateStr === '2036-06-15',
    `Simulated 2035-06-15 -> Window: ${simulatedWindow.minDateStr} to ${simulatedWindow.maxDateStr}`
  );

  assert("Scenario 10b: Leap Year February 29 properly clamps to February 28 of the following year",
    leapWindow.minDateStr === '2028-02-29' && leapWindow.maxDateStr === '2029-02-28',
    `Simulated Leap 2028-02-29 -> Clamped boundary: ${leapWindow.minDateStr} to ${leapWindow.maxDateStr}`
  );

  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
}

runDateTests();
