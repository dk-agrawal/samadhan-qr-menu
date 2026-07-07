const express = require('express');
const { getPublicRestaurant } = require('../controllers/publicRestaurantController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/:slug', asyncHandler(getPublicRestaurant));

module.exports = router;
