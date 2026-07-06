const express = require('express');
const router = express.Router();
const { 
    updateUserProfile, 
    getUsers 
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/profile')
    .put(protect, updateUserProfile);

router.route('/')
    .get(protect, authorize('ADMIN'), getUsers);

module.exports = router;
