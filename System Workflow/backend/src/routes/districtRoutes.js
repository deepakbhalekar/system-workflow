const express = require('express');
const router = express.Router();
const districtController = require('../controllers/districtController');

// API Endpoint: GET /api/v1/district/123
router.get('/:districtId', districtController.getDistrictSnapshot);

module.exports = router;