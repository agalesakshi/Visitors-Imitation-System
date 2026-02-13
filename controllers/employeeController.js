const VisitorRequest = require('../Model/visitorsRequest');
const path = require('path');

// 1. Create a visitor request
exports.createVisitorRequest = async (req, res) => {
  try {
    const {
      visitorName,
      visitorEmail,
      visitorPhone,
      visitorOrganization,
      visitPurpose,
      visitDate,
      visitTime
    } = req.body;

    const idProof = req.file ? `/uploads/${req.file.filename}` : null;

    const newRequest = new VisitorRequest({
      employeeId: req.user._id,
      visitorName,
      visitorEmail,
      visitorPhone,
      visitorOrganization,
      visitPurpose,
      visitDate,
      visitTime,
      idProof
    });

    await newRequest.save();
    res.status(201).json({ message: 'Visitor request sent', request: newRequest });
  } catch (error) {
    console.error('Error creating visitor request:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// 2. Get visitor history
exports.getVisitorHistory = async (req, res) => {
  try {
    const { status, date, name } = req.query;

    let query = { employeeId: req.user._id };

    if (status) query.status = status;
    if (date) query.visitDate = { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) };
    if (name) query.visitorName = { $regex: new RegExp(name, 'i') };

    const history = await VisitorRequest.find(query).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    console.error('Error fetching visitor history:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// get visitor request 

exports.getMyVisitorRequests = async (req, res) => {
  try {
    const requests = await VisitorRequest.find({ employeeId: req.user._id }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error("Error fetching my requests:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

/// 3. Reschedule a visitor request by email + visitDate
exports.rescheduleVisitorRequest = async (req, res) => {
  try {
    const { visitorEmail, visitDate, newDate, newTime } = req.body;

    if (!visitorEmail || !visitDate || !newDate || !newTime) {
      return res.status(400).json({ error: 'visitorEmail, visitDate, newDate and newTime are required' });
    }

    // parse visitDate (incoming format 'YYYY-MM-DD' from <input type="date">)
    const d = new Date(visitDate);
    if (isNaN(d.getTime())) {
      return res.status(400).json({ error: 'Invalid visitDate' });
    }

    // create date range [startOfDay, nextDay)
    const start = new Date(d.setHours(0,0,0,0));
    const end = new Date(start.getTime() + 24*60*60*1000);

    const query = {
      visitorEmail,
      employeeId: req.user._id,
      status: 'pending',
      visitDate: { $gte: start, $lt: end }
    };

    const update = {
      visitDate: new Date(newDate),
      visitTime: newTime,
      // optionally mark rescheduled flag
      rescheduled: true
    };

    const options = { new: true }; // return updated document

    const updated = await VisitorRequest.findOneAndUpdate(query, update, options).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Pending request not found for that visitor email & date' });
    }

    return res.status(200).json({ message: 'Request rescheduled', updated });
  } catch (err) {
    console.error('Reschedule error:', err);
    return res.status(500).json({ error: 'Server error during rescheduling' });
  }
};
// Get requests by status (for the logged-in employee)
exports.getRequestStatus = async (req, res) => {
  try {
    // allow ?status=accepted or ?status=rejected or no param to return both
    const { status } = req.query;
    const query = { employeeId: req.user._id };

    if (status) {
      // accept comma-separated: ?status=accepted,rejected
      const statuses = status.split(',').map(s => s.trim().toLowerCase());
      query.status = { $in: statuses };
    } else {
      // default: only accepted and rejected (exclude pending)
      query.status = { $in: ['accepted', 'rejected'] };
    }

    const requests = await VisitorRequest.find(query)
      .select('-__v') // optional
      .sort({ visitDate: -1, createdAt: -1 })
      .lean();

    res.status(200).json(requests);
  } catch (err) {
    console.error('Error fetching request statuses:', err);
    res.status(500).json({ error: 'Server error' });
  }
};