const VisitorRequest = require('../Model/visitorsRequest');

const createVisitorRequest = async (req, res) => {
  try {
    const employeeId = req.user._id;
    const { visitorName, visitorEmail, visitPurpose, visitDate } = req.body;

    if (!visitorName || !visitorEmail || !visitPurpose || !visitDate) {
      return res.status(400).json({ message: 'All fields are required including visit date' });
    }

    const newRequest = new VisitorRequest({
      employeeId,
      visitorName,
      visitorEmail,
      visitPurpose,
      visitDate: new Date(visitDate),
    });

    await newRequest.save();
    res.status(201).json({ message: 'Visitor request sent successfully', request: newRequest });
  } catch (error) {
    console.error('Error in createVisitorRequest:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyVisitorRequests = async (req, res) => {
  try {
    const employeeId = req.user._id;
    const requests = await VisitorRequest.find({ employeeId }).sort({ createdAt: -1 });
    res.status(200).json({ requests });
  } catch (error) {
    console.error('Error in getMyVisitorRequests:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const reschedulevisitorRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { visitPurpose, visitorEmail, visitDate } = req.body;

    const request = await VisitorRequest.findOne({ _id: id, employeeId: req.user._id });
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be rescheduled' });
    }

    if (!visitDate || isNaN(Date.parse(visitDate))) {
      return res.status(400).json({ message: 'Invalid or missing visit date' });
    }

    request.visitPurpose = visitPurpose || request.visitPurpose;
    request.visitorEmail = visitorEmail || request.visitorEmail;
    request.visitDate = new Date(visitDate);

    await request.save();
    res.status(200).json({ message: 'Request rescheduled successfully', request });

  } catch (err) {
    console.error('Error in reschedulevisitorRequest:', err);
    res.status(500).json({ message: 'Server error while rescheduling request' });
  }
};

module.exports = {
  createVisitorRequest,
  getMyVisitorRequests,
  reschedulevisitorRequest,
};
