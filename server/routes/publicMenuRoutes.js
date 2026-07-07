const express = require('express');
const { getPublicMenu } = require('../controllers/publicMenuController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/:slug/menu', asyncHandler(getPublicMenu));

module.exports = router;
