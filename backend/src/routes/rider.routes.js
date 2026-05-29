const express = require('express');
const router = express.Router();
const riderController = require('../controllers/rider.controller');

router.get('/', riderController.getAllRiders);
router.post('/', riderController.createRider);
router.put('/:id', riderController.updateRider);
router.get('/search', riderController.searchRiders);
router.get('/by-phone', riderController.getByPhone);
router.get('/by-plate', riderController.getByPlate);
router.get('/:id', riderController.getRiderById);
router.patch('/:id/status', riderController.updateRiderStatus);

module.exports = router;
