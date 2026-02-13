// routes/supervisorRoutes.js
const express = require('express');
const router = express.Router();


// routes/supervisorRoutes.js


const auth = require('../Middleware/authMiddleware'); // or your path
const role = require('../middleware/rolemiddleware'); // role('supervisor')
const ctrl = require('../controllers/supervisorController');

router.get('/dashboard/today', auth, role('supervisor'), ctrl.getTodaysVisits);
router.get('/dashboard/counts', auth, role('supervisor'), ctrl.getCounts);
router.get('/approved', auth, role('supervisor'), ctrl.getAcceptedVisitors);
router.post('/gatepass/:requestId', auth, role('supervisor'), ctrl.createGatePass);
router.post('/checkin/:requestId', auth, role('supervisor'), ctrl.checkInVisitor);
router.post('/checkout/:requestId', auth, role('supervisor'), ctrl.checkOutVisitor);
router.post('/reschedule/:requestId', auth, role('supervisor'), ctrl.rescheduleVisit);
router.get('/history', auth, role('supervisor'), ctrl.getVisitorHistory);

module.exports = router;


module.exports = router;
