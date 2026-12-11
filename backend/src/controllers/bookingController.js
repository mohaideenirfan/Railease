const { query, get, run } = require('../db/database');
const { validateIdProof, maskIdProofNumber } = require('../utils/idProofValidator');
const { calculateFareBreakdown } = require('../utils/fareCalculator');
const { validateJourneyDate } = require('../utils/dateValidator');
const { getAvailabilityForSingleClass, reserveSeatsForTrainAndDate, releaseSeatsForTrainAndDate } = require('../utils/seatAvailabilityService');
const { sendTicketConfirmationEmail } = require('../utils/emailService');

// Helper to evaluate and transition completed journeys idempotently
const updateCompletedJourneys = async () => {
  try {
    const activeBookings = await query(`
      SELECT b.id, b.pnr, b.journey_date, b.train_id, t.arrival_time, t.departure_time
      FROM bookings b
      LEFT JOIN trains t ON b.train_id = t.id
      WHERE b.booking_status = 'CONFIRMED' AND b.payment_status = 'SUCCESS'
    `);

    const now = new Date();

    for (const b of activeBookings) {
      if (!b.journey_date) continue;

      let arrivalDateStr = b.journey_date;
      let arrivalHour = 23;
      let arrivalMinute = 59;

      if (b.arrival_time) {
        const parts = b.arrival_time.split(':');
        if (parts.length >= 2) {
          arrivalHour = parseInt(parts[0], 10);
          arrivalMinute = parseInt(parts[1], 10);
        }
      }

      // Handle multi-day / overnight trips
      let daysToAdd = 0;
      if (b.departure_time && b.arrival_time) {
        const depParts = b.departure_time.split(':');
        const depMinutes = parseInt(depParts[0], 10) * 60 + parseInt(depParts[1], 10);
        const arrMinutes = arrivalHour * 60 + arrivalMinute;
        if (arrMinutes <= depMinutes) {
          daysToAdd = 1;
        }
      }

      const arrivalDate = new Date(`${arrivalDateStr}T00:00:00`);
      arrivalDate.setDate(arrivalDate.getDate() + daysToAdd);
      arrivalDate.setHours(arrivalHour, arrivalMinute, 0, 0);

      if (now >= arrivalDate) {
        await run(`UPDATE bookings SET booking_status = 'COMPLETED' WHERE id = ? AND booking_status = 'CONFIRMED'`, [b.id]);
        await run(`UPDATE booking_passengers SET status = 'COMPLETED' WHERE booking_id = ? AND status = 'CNF'`, [b.id]);
      }
    }
  } catch (err) {
    console.error('Error auto-updating completed journeys:', err);
  }
};

// Helper to generate unique 10-digit PNR with collision retry
const generatePNR = async () => {
  let pnr = '';
  let exists = true;
  let attempts = 0;
  while (exists && attempts < 10) {
    pnr = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    const existing = await get(`SELECT id FROM bookings WHERE pnr = ?`, [pnr]);
    if (!existing) {
      exists = false;
    }
    attempts++;
  }
  return pnr;
};

const createBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      train_id,
      from_station,
      to_station,
      journey_date,
      quota,
      travel_class,
      passengers,
      auto_upgradation,
      payment_method,
      use_wallet
    } = req.body;

    if (!train_id || !from_station || !to_station || !journey_date || !travel_class || !passengers) {
      return res.status(400).json({ error: 'Incomplete booking details provided.' });
    }

    // STRICT 12-MONTH ADVANCE BOOKING PERIOD VALIDATION
    const dateCheck = validateJourneyDate(journey_date);
    if (!dateCheck.valid) {
      return res.status(400).json({ error: dateCheck.error });
    }

    if (from_station === to_station) {
      return res.status(400).json({ error: 'Source and Destination stations cannot be the same.' });
    }

    // STRICT PASSENGER LIMIT RULE: 1 to max 4 passengers
    if (!Array.isArray(passengers) || passengers.length === 0) {
      return res.status(400).json({ error: 'Please add at least 1 passenger for booking.' });
    }

    if (passengers.length > 4) {
      return res.status(400).json({ error: 'Maximum 4 passengers can be booked in a single transaction.' });
    }

    // Validate passenger names, age and ID proof details
    const nameRegex = /^[A-Za-z\s'.-]+$/;
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.name || !p.name.trim() || !nameRegex.test(p.name.trim())) {
        return res.status(400).json({ error: `Passenger ${i + 1} must have a valid full name (letters, spaces, hyphens, and apostrophes only).` });
      }
      const ageNum = parseInt(p.age, 10);
      if (isNaN(ageNum) || ageNum < 5 || ageNum > 100) {
        return res.status(400).json({ error: `Passenger ${i + 1} age must be between 5 and 100 years.` });
      }
      const idCheck = validateIdProof(p.id_proof_type, p.id_proof_number);
      if (!idCheck.valid) {
        return res.status(400).json({ error: `Passenger ${i + 1}: ${idCheck.error}` });
      }
    }

    // Fetch Train Details
    const train = await get(`SELECT * FROM trains WHERE id = ?`, [train_id]);
    if (!train) return res.status(404).json({ error: 'Selected train not found.' });

    // Fetch Train Class & Base Fare for the specific journey date
    const classRow = await getAvailabilityForSingleClass(train_id, journey_date, travel_class);
    if (!classRow) return res.status(400).json({ error: 'Invalid travel class selected.' });

    if (classRow.available_seats < passengers.length) {
      return res.status(400).json({ error: `Not enough available seats in ${travel_class} on ${journey_date}. Only ${classRow.available_seats} seat(s) remaining.` });
    }

    // ATOMIC SEAT RESERVATION DECREMENT FOR SPECIFIC JOURNEY DATE
    const seatUpdateSuccess = await reserveSeatsForTrainAndDate(train.id, journey_date, travel_class, passengers.length);

    if (!seatUpdateSuccess) {
      return res.status(400).json({ error: `Seats in class ${travel_class} are no longer available for ${journey_date}. Please select another class or train.` });
    }

    // Also update general train_classes record for legacy fallback
    await run(`
      UPDATE train_classes 
      SET available_seats = MAX(0, available_seats - ?) 
      WHERE train_id = ? AND class_code = ?
    `, [passengers.length, train.id, travel_class]);

    // Fetch Configured GST Rate
    const gstRow = await get(`SELECT gst_percentage FROM gst_config WHERE status = 'ACTIVE' LIMIT 1`);
    const gstRate = (gstRow && gstRow.gst_percentage >= 0) ? gstRow.gst_percentage : 5.0;

    // Calculate Route Distance between from_station and to_station
    const r1 = await get(`SELECT distance_km FROM routes WHERE train_id = ? AND station_code = ?`, [train.id, from_station]);
    const r2 = await get(`SELECT distance_km FROM routes WHERE train_id = ? AND station_code = ?`, [train.id, to_station]);
    const distanceKm = (r1 && r2) ? Math.abs(r2.distance_km - r1.distance_km) : 500;

    // Calculate Fare Components on Backend using reusable Fare Calculator
    const fareCalc = calculateFareBreakdown({
      trainType: train.train_type,
      travelClass: travel_class,
      baseFare: classRow.base_fare,
      distanceKm,
      quota: quota || 'General',
      passengerCount: passengers.length,
      configuredGstRate: gstRate
    });

    const passCount = passengers.length;
    const totalBaseFare = fareCalc.total_base_fare;
    const reservationCharge = fareCalc.reservation_charge;
    const superfastCharge = fareCalc.superfast_charge;
    const cateringCharge = fareCalc.catering_charge;
    const convenienceFee = fareCalc.convenience_fee;
    const totalFare = fareCalc.total_fare;
    const gstAmount = fareCalc.gst_amount;

    // Handle Wallet Balance Deduction if requested
    let walletDeduction = 0.0;
    let finalPayable = totalFare;
    let userWallet = await get(`SELECT balance FROM wallet WHERE user_id = ?`, [userId]);
    const currentBalance = userWallet ? userWallet.balance : 0.0;

    if (use_wallet && currentBalance > 0) {
      walletDeduction = Math.min(currentBalance, totalFare);
      finalPayable = parseFloat((totalFare - walletDeduction).toFixed(2));
    }

    const pnr = await generatePNR();
    const bookingId = 'BK-' + Math.floor(100000 + Math.random() * 900000);
    const transactionId = 'TXN-' + Date.now();

    // Insert Booking
    const bookingResult = await run(`
      INSERT INTO bookings (
        pnr, booking_id, transaction_id, user_id, train_id, train_number, train_name,
        journey_date, from_station, to_station, quota, travel_class, passenger_count,
        auto_upgradation, auto_upgraded, base_fare, reservation_charge, superfast_charge,
        catering_charge, convenience_fee, gst_rate, gst_amount, total_fare, booking_status,
        payment_status, payment_method, wallet_deduction
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', 'SUCCESS', ?, ?)
    `, [
      pnr, bookingId, transactionId, userId, train.id, train.train_number, train.train_name,
      journey_date, from_station, to_station, quota || 'General', travel_class, passCount,
      auto_upgradation ? 1 : 0, totalBaseFare, reservationCharge, superfastCharge,
      cateringCharge, convenienceFee, gstRate, gstAmount, totalFare, payment_method || 'UPI', walletDeduction
    ]);

    const newBookingId = bookingResult.id;

    // Allocate Berths & Coaches
    const coachPrefixes = { '1A': 'H', '2A': 'A', '3A': 'B', '3E': 'M', 'SL': 'S', 'CC': 'C', 'EC': 'E', '2S': 'D' };
    const coachCode = (coachPrefixes[travel_class] || 'B') + Math.floor(1 + Math.random() * 4);
    const berthTypes = ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'];

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      const allocatedBerth = (p.berth_preference && p.berth_preference !== 'No Preference')
        ? p.berth_preference + ' ' + (20 + i * 3)
        : berthTypes[i % berthTypes.length] + ' ' + (20 + i * 3);

      await run(`
        INSERT INTO booking_passengers (
          booking_id, passenger_name, age, gender, berth_preference, allocated_berth, allocated_coach, id_proof_type, id_proof_number, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CNF')
      `, [newBookingId, p.name, parseInt(p.age, 10), p.gender || 'Male', p.berth_preference || 'No Preference', allocatedBerth, coachCode, p.id_proof_type || 'Aadhaar', p.id_proof_number || '']);
    }

    // Record Payment
    await run(`
      INSERT INTO payments (transaction_id, booking_id, user_id, amount, payment_method, payment_status, payment_ref)
      VALUES (?, ?, ?, ?, ?, 'SUCCESS', ?)
    `, [transactionId, newBookingId, userId, finalPayable, payment_method || 'UPI', 'GATEWAY-' + Date.now()]);

    // Update Wallet if deducted
    if (walletDeduction > 0) {
      await run(`UPDATE wallet SET balance = balance - ? WHERE user_id = ?`, [walletDeduction, userId]);
      await run(`
        INSERT INTO wallet_transactions (user_id, type, amount, description, pnr)
        VALUES (?, 'DEBIT', ?, ?, ?)
      `, [userId, walletDeduction, `Wallet used for Booking PNR: ${pnr}`, pnr]);
    }

    // Send Notification
    await run(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, 'Booking Confirmed!', ?, 'SUCCESS')
    `, [userId, `Your booking for ${train.train_name} (PNR: ${pnr}) is confirmed!`]);

    // Fetch User Details for Email Dispatch
    const userObj = await get(`SELECT id, username, email FROM users WHERE id = ?`, [userId]);
    const userEmail = userObj ? userObj.email : 'user@railease.com';

    // Dispatch Official IRCTC / RailEase ERS E-Ticket Email
    let emailResult = null;
    try {
      emailResult = await sendTicketConfirmationEmail({
        booking: {
          id: newBookingId,
          pnr,
          booking_id: bookingId,
          transaction_id: transactionId,
          train_number: train.train_number,
          train_name: train.train_name,
          journey_date,
          travel_class,
          quota,
          from_station,
          to_station,
          total_fare: totalFare,
          base_fare: totalBaseFare,
          gst_amount: gstAmount
        },
        user: userObj,
        train,
        passengers,
        fareBreakdown: fareCalc
      });
    } catch (eMailErr) {
      console.error('Email dispatch error (non-fatal):', eMailErr);
    }

    return res.status(201).json({
      message: `Ticket booked successfully! Confirmation email sent to ${userEmail}.`,
      id: newBookingId,
      pnr,
      booking_id: bookingId,
      transaction_id: transactionId,
      total_fare: totalFare,
      wallet_deduction: walletDeduction,
      final_payable: finalPayable,
      email_sent: emailResult ? emailResult.success : true,
      email_recipient: userEmail,
      preview_url: emailResult ? emailResult.previewUrl : null
    });
  } catch (err) {
    console.error('Booking error:', err);
    return res.status(500).json({ error: 'Failed to create booking. Please try again.' });
  }
};

const getPNRStatus = async (req, res) => {
  try {
    const { pnr } = req.params;
    // Auto-update any completed journeys first
    await updateCompletedJourneys();

    const booking = await get(`SELECT * FROM bookings WHERE pnr = ?`, [pnr]);
    if (!booking) return res.status(404).json({ error: 'Invalid PNR Number. Booking not found.' });

    const passengers = await query(`SELECT * FROM booking_passengers WHERE booking_id = ?`, [booking.id]);
    const train = await get(`SELECT * FROM trains WHERE id = ?`, [booking.train_id]);
    const fromStation = await get(`SELECT name, city FROM stations WHERE code = ?`, [booking.from_station]);
    const toStation = await get(`SELECT name, city FROM stations WHERE code = ?`, [booking.to_station]);

    const isCompleted = booking.booking_status === 'COMPLETED';

    return res.json({
      ...booking,
      train_number: train ? train.train_number : booking.train_number,
      train_name: train ? train.train_name : booking.train_name,
      departure_time: train ? train.departure_time : '16:55',
      arrival_time: train ? train.arrival_time : '08:35',
      from_station_name: fromStation ? fromStation.name : booking.from_station,
      to_station_name: toStation ? toStation.name : booking.to_station,
      is_completed: isCompleted,
      passengers: passengers.map(p => ({
        ...p,
        id_proof_number: maskIdProofNumber(p.id_proof_number)
      }))
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch PNR status.' });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    // Auto-update any completed journeys first
    await updateCompletedJourneys();

    const bookings = await query(`
      SELECT b.*, t.departure_time, t.arrival_time
      FROM bookings b
      LEFT JOIN trains t ON b.train_id = t.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [userId]);

    const populated = await Promise.all(bookings.map(async (b) => {
      const passengers = await query(`SELECT * FROM booking_passengers WHERE booking_id = ?`, [b.id]);
      const fromSt = await get(`SELECT name FROM stations WHERE code = ?`, [b.from_station]);
      const toSt = await get(`SELECT name FROM stations WHERE code = ?`, [b.to_station]);
      return {
        ...b,
        from_station_name: fromSt ? fromSt.name : b.from_station,
        to_station_name: toSt ? toSt.name : b.to_station,
        passengers
      };
    }));

    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user bookings.' });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const booking = await get(`SELECT * FROM bookings WHERE (id = ? OR booking_id = ?) AND user_id = ?`, [id, id, userId]);
    if (!booking) return res.status(404).json({ error: 'Booking not found or access denied.' });

    if (booking.booking_status === 'CANCELLED') {
      return res.status(400).json({ error: 'This ticket has already been cancelled.' });
    }

    if (booking.booking_status === 'COMPLETED') {
      return res.status(400).json({ error: 'Cannot cancel a journey that has already been completed.' });
    }

    // Cancellation Fee Calculation (e.g. ₹120 per passenger)
    const cancellationChargePerPass = 120.0;
    const totalCancellationCharge = cancellationChargePerPass * booking.passenger_count;
    const refundAmount = Math.max(0, parseFloat((booking.total_fare - totalCancellationCharge).toFixed(2)));

    const cancellationId = 'CAN-' + Date.now();

    // Update Booking Status
    await run(`UPDATE bookings SET booking_status = 'CANCELLED', payment_status = 'REFUNDED' WHERE id = ?`, [booking.id]);
    await run(`UPDATE booking_passengers SET status = 'CAN' WHERE booking_id = ?`, [booking.id]);

    // Restore Available Seats for the specific journey date
    await releaseSeatsForTrainAndDate(booking.train_id, booking.journey_date, booking.travel_class, booking.passenger_count);

    // Also update general train_classes record for legacy fallback
    await run(`
      UPDATE train_classes SET available_seats = available_seats + ? WHERE train_id = ? AND class_code = ?
    `, [booking.passenger_count, booking.train_id, booking.travel_class]);

    // Record Cancellation
    await run(`
      INSERT INTO cancellations (cancellation_id, booking_id, pnr, user_id, original_fare, cancellation_charge, gst_adjustment, refund_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, 0.0, ?, 'REFUNDED')
    `, [cancellationId, booking.id, booking.pnr, userId, booking.total_fare, totalCancellationCharge, refundAmount]);

    // Credit Refund to Wallet
    await run(`INSERT OR IGNORE INTO wallet (user_id, balance) VALUES (?, 0.0)`, [userId]);
    await run(`UPDATE wallet SET balance = balance + ? WHERE user_id = ?`, [refundAmount, userId]);

    await run(`
      INSERT INTO wallet_transactions (user_id, type, amount, description, pnr)
      VALUES (?, 'CREDIT', ?, ?, ?)
    `, [userId, refundAmount, `Refund credited for cancelled PNR: ${booking.pnr}`, booking.pnr]);

    // Notification on Wallet Refund Credit
    await run(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, 'Wallet Credited', ?, 'SUCCESS')
    `, [userId, `₹${refundAmount} refund credited to your Refund Wallet for cancelled PNR: ${booking.pnr}.`]);

    return res.json({
      message: 'Ticket cancelled successfully!',
      cancellation_id: cancellationId,
      original_fare: booking.total_fare,
      cancellation_charge: totalCancellationCharge,
      refund_amount: refundAmount,
      refund_status: 'CREDITED_TO_WALLET'
    });
  } catch (err) {
    console.error('Cancel booking error:', err);
    return res.status(500).json({ error: 'Failed to cancel ticket.' });
  }
};

const resendEmailTicket = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const booking = await get(`SELECT * FROM bookings WHERE (id = ? OR booking_id = ?) AND user_id = ?`, [id, id, userId]);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    const userObj = await get(`SELECT id, username, email FROM users WHERE id = ?`, [userId]);
    const toEmail = userObj ? userObj.email : 'user@railease.com';
    const train = await get(`SELECT * FROM trains WHERE id = ?`, [booking.train_id]);
    const passengers = await query(`SELECT * FROM booking_passengers WHERE booking_id = ?`, [booking.id]);

    const emailResult = await sendTicketConfirmationEmail({
      booking,
      user: userObj,
      train,
      passengers
    });

    return res.json({
      message: `E-Ticket successfully emailed to ${toEmail}!`,
      to_email: toEmail,
      preview_url: emailResult ? emailResult.previewUrl : null
    });
  } catch (err) {
    console.error('Resend email error:', err);
    return res.status(500).json({ error: 'Failed to resend ticket email.' });
  }
};

const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await query(`
      SELECT id, title, message, type, is_read, created_at
      FROM notifications
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `, [userId]);

    return res.json(notifications);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user notifications.' });
  }
};

module.exports = { createBooking, getPNRStatus, getUserBookings, cancelBooking, resendEmailTicket, updateCompletedJourneys, getUserNotifications };
