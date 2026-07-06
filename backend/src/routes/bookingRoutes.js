const express = require('express');
const router = express.Router();
const { 
    createBooking, 
    getBookings, 
    updateBookingStatus 
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('RESIDENT'), createBooking)
    .get(protect, getBookings);

router.put('/:id/status', protect, updateBookingStatus);

module.exports = router;
