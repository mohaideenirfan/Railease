const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const authCtrl = require('../controllers/authController');
const trainCtrl = require('../controllers/trainController');
const bookingCtrl = require('../controllers/bookingController');
const paymentCtrl = require('../controllers/paymentController');
const walletCtrl = require('../controllers/walletController');
const adminCtrl = require('../controllers/adminController');
const supportCtrl = require('../controllers/supportController');

// Authentication Routes
router.get('/auth/captcha', authCtrl.generateCaptcha);
router.post('/auth/register', authCtrl.registerUser);
router.post('/auth/login', authCtrl.loginUser);
router.post('/auth/admin/login', authCtrl.adminLogin);
router.get('/auth/profile', authenticate, authCtrl.getProfile);

// Customer Support Enquiry Routes
router.post('/support/enquiries', supportCtrl.submitEnquiry);
router.get('/admin/enquiries', authenticate, requireAdmin, supportCtrl.getAdminEnquiries);
router.put('/admin/enquiries/:id/status', authenticate, requireAdmin, supportCtrl.updateEnquiryStatus);

// Train & Station Public Routes
router.get('/stations', trainCtrl.getStations);
router.get('/trains/stations', trainCtrl.getStations);
router.get('/trains', trainCtrl.getAllTrains);
router.get('/trains/search', trainCtrl.searchTrains);
router.get('/trains/:id', trainCtrl.getTrainDetails);
router.get('/trains/:id/location', trainCtrl.getTrainLocation);

// PNR Status Route
router.get('/pnr/:pnr', bookingCtrl.getPNRStatus);

// Payment Gateway Mock Route
router.post('/payments/process', paymentCtrl.processMockPayment);

// User Protected Routes (Requires JWT)
router.post('/bookings', authenticate, bookingCtrl.createBooking);
router.get('/bookings', authenticate, bookingCtrl.getUserBookings);
router.post('/bookings/:id/cancel', authenticate, bookingCtrl.cancelBooking);
router.post('/tickets/:id/email', authenticate, bookingCtrl.resendEmailTicket);

// Wallet & Notification Protected Routes
router.get('/wallet', authenticate, walletCtrl.getWalletDetails);
router.get('/notifications', authenticate, bookingCtrl.getUserNotifications);

// Admin Protected Routes (Requires JWT + Admin role)
router.get('/admin/dashboard', authenticate, requireAdmin, adminCtrl.getAdminDashboardStats);
router.get('/admin/trains', authenticate, requireAdmin, adminCtrl.getAllTrainsAdmin);
router.post('/admin/trains', authenticate, requireAdmin, adminCtrl.addTrainAdmin);
router.put('/admin/trains/:id', authenticate, requireAdmin, adminCtrl.updateTrainAdmin);
router.delete('/admin/trains/:id', authenticate, requireAdmin, adminCtrl.deleteTrainAdmin);
router.get('/admin/trains/:id/routes', authenticate, requireAdmin, adminCtrl.getTrainRoutesAdmin);
router.post('/admin/trains/:id/routes', authenticate, requireAdmin, adminCtrl.addRouteStopAdmin);
router.delete('/admin/routes/:id', authenticate, requireAdmin, adminCtrl.deleteRouteStopAdmin);
router.post('/admin/stations', authenticate, requireAdmin, adminCtrl.addStationAdmin);
router.get('/admin/users', authenticate, requireAdmin, adminCtrl.getUsersAdmin);
router.put('/admin/users/:id/toggle', authenticate, requireAdmin, adminCtrl.toggleUserStatusAdmin);
router.get('/admin/bookings', authenticate, requireAdmin, adminCtrl.getAllBookingsAdmin);
router.get('/admin/refunds', authenticate, requireAdmin, adminCtrl.getAllRefundsAdmin);
router.get('/admin/gst', authenticate, requireAdmin, adminCtrl.getGstConfigAdmin);
router.put('/admin/gst', authenticate, requireAdmin, adminCtrl.updateGstConfigAdmin);

module.exports = router;
