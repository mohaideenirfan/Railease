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
  console.log('TESTING NOTIFICATIONS LOGIC & WALLET CREDITED BEHAVIOR');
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

  // Ashlin (user 9) has never cancelled or had refund
  const ashlinToken = jwt.sign({ id: 9, username: 'Ashlin23', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });

  // 1. Ashlin checks notifications: should NOT have "Wallet Credited"
  const notifRes = await apiCall('/api/notifications', 'GET', null, ashlinToken);
  assert('Ashlin notifications endpoint returns 200', notifRes.status === 200);
  const hasWalletCredited = Array.isArray(notifRes.data) && notifRes.data.some(n => n.title && n.title.includes('Wallet Credited'));
  assert('Ashlin does NOT have "Wallet Credited" notification', !hasWalletCredited, `Notifications count: ${(notifRes.data || []).length}, Titles: ${(notifRes.data || []).map(n => n.title).join(', ')}`);

  // 2. Test user who cancels a ticket: "Wallet Credited" MUST be generated!
  const regularUserToken = jwt.sign({ id: 2, username: 'rahul123', role: 'USER' }, 'railease_super_secret_jwt_key_2026_production_style', { expiresIn: '1d' });

  // Book a ticket in 3A
  const bookRes = await apiCall('/api/bookings', 'POST', {
    train_id: 1,
    train_number: '12675',
    from_station: 'MAS',
    to_station: 'CBE',
    journey_date: '2026-10-30',
    travel_class: '3A',
    quota: 'General',
    passengers: [
      {
        name: 'Refund Notification Tester',
        age: 30,
        gender: 'Male',
        berth_preference: 'Window',
        id_proof_type: 'Aadhaar',
        id_proof_number: '987654321011'
      }
    ]
  }, regularUserToken);

  assert('Booking created for refund notification test', bookRes.status === 201 && bookRes.data?.id, `Status: ${bookRes.status}, Body: ${JSON.stringify(bookRes.data)}`);
  const bookingId = bookRes.data.id;

  // Cancel the booking so a wallet refund is credited
  const cancelRes = await apiCall(`/api/bookings/${bookingId}/cancel`, 'POST', {}, regularUserToken);
  assert('Booking cancelled and refund credited to wallet', cancelRes.status === 200 && cancelRes.data?.refund_amount > 0, `Refund Amount: ₹${cancelRes.data?.refund_amount}`);

  // Check notifications now: MUST have "Wallet Credited" notification!
  const regularNotifs = await apiCall('/api/notifications', 'GET', null, regularUserToken);
  const walletCreditedNotif = (regularNotifs.data || []).find(n => n.title === 'Wallet Credited');
  assert('Notification "Wallet Credited" now appears after actual refund', !!walletCreditedNotif, `Notification: "${walletCreditedNotif ? walletCreditedNotif.message : 'None'}"`);

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
