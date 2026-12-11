const http = require('http');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'railease_super_secret_jwt_key_2026_production_style';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api' + path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        ...headers
      }
    }, (res) => {
      let resData = '';
      res.on('data', chunk => resData += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(resData);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, raw: resData });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('=== STARTING UPI TRANSACTION ID / UTR TESTS ===\n');

  // 1. Test empty UPI transaction ID
  const resEmpty = await request('POST', '/payments/process', {
    amount: 850,
    payment_method: 'UPI',
    upi_transaction_id: ''
  });
  console.log('1. Empty UPI Transaction ID test:');
  console.log('   Status:', resEmpty.status, '| Error message:', resEmpty.data.error);
  if (resEmpty.status === 400 && resEmpty.data.error.includes('required')) {
    console.log('   ✅ PASS: Rejected empty transaction ID as expected.\n');
  } else {
    console.log('   ❌ FAIL: Did not reject empty transaction ID properly.\n');
  }

  // 2. Test short UPI transaction ID (< 6 chars)
  const resShort = await request('POST', '/payments/process', {
    amount: 850,
    payment_method: 'UPI',
    upi_transaction_id: '123'
  });
  console.log('2. Short UPI Transaction ID test (< 6 chars):');
  console.log('   Status:', resShort.status, '| Error message:', resShort.data.error);
  if (resShort.status === 400 && resShort.data.error.includes('at least 6 characters')) {
    console.log('   ✅ PASS: Rejected short transaction ID as expected.\n');
  } else {
    console.log('   ❌ FAIL: Did not reject short transaction ID properly.\n');
  }

  // 3. Test valid 12-digit UTR pasted (e.g. 429810385921)
  const resValidUtr = await request('POST', '/payments/process', {
    amount: 850,
    payment_method: 'UPI',
    upi_transaction_id: '429810385921'
  });
  console.log('3. Valid 12-digit UTR (429810385921) test:');
  console.log('   Status:', resValidUtr.status, '| Result:', resValidUtr.data.status, '| Txn:', resValidUtr.data.transaction_id, '| UTR:', resValidUtr.data.upi_transaction_id);
  if (resValidUtr.status === 200 && resValidUtr.data.status === 'SUCCESS' && resValidUtr.data.upi_transaction_id === '429810385921') {
    console.log('   ✅ PASS: Accepted 12-digit UTR successfully.\n');
  } else {
    console.log('   ❌ FAIL: Did not accept 12-digit UTR.\n');
  }

  // 4. Test login and complete booking using UPI payment
  const token = jwt.sign({ id: 9, username: 'Ashlin23', role: 'USER' }, JWT_SECRET, { expiresIn: '1d' });
  console.log('4. Authenticated test user: Ashlin (ID: 9)');

  // Book a ticket with UPI payment
  const bookingPayload = {
    train_id: 1,
    travel_class: '3A',
    from_station: 'MAS',
    to_station: 'CBE',
    journey_date: '2026-11-20',
    passengers: [
      { name: 'Ashlin Paul', age: 25, gender: 'M', berth_preference: 'WINDOW', id_proof_type: 'Aadhaar Card', id_proof_number: '987654321098' }
    ],
    catering_opted: false,
    use_wallet: false,
    payment_method: 'UPI'
  };

  const bookingRes = await request('POST', '/bookings', bookingPayload, {
    Authorization: `Bearer ${token}`
  });

  console.log('5. Booking submission with UPI payment:');
  console.log('   Status:', bookingRes.status, '| PNR:', bookingRes.data.pnr, '| Status:', bookingRes.data.booking_status);
  if (bookingRes.status === 201 && bookingRes.data.pnr) {
    console.log('   ✅ PASS: Full UPI booking succeeded with PNR:', bookingRes.data.pnr, '\n');
  } else {
    console.log('   ❌ FAIL: Booking failed:', bookingRes.data, '\n');
  }

  console.log('=== ALL TESTS COMPLETED ===');
}

runTests().catch(console.error);
