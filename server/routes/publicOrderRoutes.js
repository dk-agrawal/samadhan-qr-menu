const router = require('express').Router();
const { createPublicOrder, getPublicOrder } = require('../controllers/publicOrderController');
router.post('/', createPublicOrder);
router.get('/:orderNumber', getPublicOrder);
module.exports = router;
