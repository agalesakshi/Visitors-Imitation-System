// 
const express = require('express');
const router = express.Router();

const {
  addEmployee,
  getVisitorRequests,
  updateVisitorRequestStatus,
  getAllEmployees,
  toggleEmployeeStatus,
  deleteEmployee,

  getEmployeeCounts,
  getVisitorRequestCount
} = require('../controllers/adminController');

const auth = require('../Middleware/authMiddleware');
const role = require('../Middleware/rolemiddleware');

// 🟢 Add new employee
router.post('/add-employee', auth, role('admin'), addEmployee);

// 🟢 Get all employees
router.get('/employees', auth, role('admin'), getAllEmployees);

// 🟢 Toggle employee active/inactive
router.patch('/employee/:id/toggle', auth, role('admin'), toggleEmployeeStatus);

// 🟢 Delete employee
router.delete('/employee/:id', auth, role('admin'), deleteEmployee);

// 🟢 Visitor requests
router.get('/visitor-requests', auth, role('admin'), getVisitorRequests);
router.put('/visitor-requests/:id', auth, role('admin'), updateVisitorRequestStatus);

router.get('/employee-counts', getEmployeeCounts);
router.get('/visitor-request-count', getVisitorRequestCount);

module.exports = router;



