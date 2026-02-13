const User = require('../Model/user');
const VisitorRequest = require('../Model/visitorsRequest');
const bcrypt = require('bcryptjs');

// 1. Add Employee (Active by default)
const addEmployee = async (req, res) => {
  try {
    const { name, email, password, department, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'All fields are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ msg: 'Employee already exists' });
    }

    const employee = new User({
      name,
      email,
      password,
      phone,
      department,
      role: 'employee',
      status: 'active'
    });

    await employee.save();
    res.status(201).json({ msg: 'Employee added successfully', employee });

  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

// 2. Get All Employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' });
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ msg: 'Failed to fetch employees', error: err.message });
  }
};

// 3. Toggle Employee Status
const toggleEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await User.findById(id);

    if (!employee) return res.status(404).json({ msg: 'Employee not found' });

    employee.status = employee.status === 'active' ? 'inactive' : 'active';
    await employee.save();

    res.status(200).json({ msg: 'Status updated', employee });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to toggle status', error: err.message });
  }
};

// 4. Delete Employee
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await User.findByIdAndDelete(id);

    if (!employee) return res.status(404).json({ msg: 'Employee not found' });

    res.status(200).json({ msg: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to delete employee', error: err.message });
  }
};

// 5. Get All Visitor Requests
const getVisitorRequests = async (req, res) => {
  try {
    const requests = await VisitorRequest.find()
      .populate('employeeId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (err) {
    res.status(500).json({ msg: 'Error fetching visitor requests', error: err.message });
  }
};

// 6. Accept/Reject Visitor Request
const updateVisitorRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }

    const request = await VisitorRequest.findById(id);
    if (!request) return res.status(404).json({ msg: 'Request not found' });

    request.status = status;
    if (status === 'rejected') {
      request.rejectionReason = reason || 'Not specified';
    } else {
      request.forwardedToSupervisor = true;
    }

    await request.save();
    res.status(200).json({ msg: `Request ${status}`, request });

  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

// 7. Employee Counts (Total + Active)
const getEmployeeCounts = async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const activeEmployees = await User.countDocuments({ role: 'employee', status: 'active' });
    res.json({ totalEmployees, activeEmployees });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// 8. Visitor Request Count
const getVisitorRequestCount = async (req, res) => {
  try {
    const visitorRequests = await VisitorRequest.countDocuments();
    res.json({ visitorRequests });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ✅ Export all
module.exports = {
  addEmployee,
  getAllEmployees,
  toggleEmployeeStatus,
  deleteEmployee,
  getVisitorRequests,
  updateVisitorRequestStatus,
  getEmployeeCounts,
  getVisitorRequestCount
};
