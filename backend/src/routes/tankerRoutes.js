const express = require('express');
const router = express.Router();
const { 
    createTanker, 
    getTankers, 
    getMyTankers, 
    updateTanker, 
    deleteTanker 
} = require('../controllers/tankerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('OPERATOR', 'ADMIN'), createTanker)
    .get(getTankers);

router.get('/me', protect, authorize('OPERATOR'), getMyTankers);

router.route('/:id')
    .put(protect, authorize('OPERATOR', 'ADMIN'), updateTanker)
    .delete(protect, authorize('OPERATOR', 'ADMIN'), deleteTanker);

module.exports = router;
