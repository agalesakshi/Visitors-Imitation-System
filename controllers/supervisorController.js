

const VisitorRequest = require('../Model/visitorsRequest');

let GatePass;
try {
  GatePass = require('../models/GatePass');
} catch (err) {
  GatePass = null;
}


async function pushHistory(reqDoc, action, byId, reason) {
  try {
    if (!reqDoc) return;
    if (!Array.isArray(reqDoc.history)) reqDoc.history = [];
    reqDoc.history.push({
      action,
      by: byId || null,
      reason: reason || '',
      at: new Date()
    });
    await reqDoc.save();
  } catch (err) {
    // history push should not block main flow
    console.error('pushHistory error:', err.message);
  }
}

/**
 * GET /api/supervisor/dashboard/today
 * Returns today's accepted visits
 */
exports.getTodaysVisits = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const visits = await VisitorRequest.find({
      status: 'accepted',
      visitDate: { $gte: start, $lte: end }
    }).populate('employeeId', 'name email phone');

    return res.json({ success: true, visits });
  } catch (err) {
    console.error('getTodaysVisits:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/supervisor/dashboard/counts
 * Returns counts: pending, active (checkedIn && !checkedOut), completed
 */
exports.getCounts = async (req, res) => {
  try {
    const pending = await VisitorRequest.countDocuments({ status: 'pending' });
    const active = await VisitorRequest.countDocuments({ checkedIn: true, checkedOut: false });
    const completed = await VisitorRequest.countDocuments({ status: 'completed' });
    return res.json({ success: true, counts: { pending, active, completed } });
  } catch (err) {
    console.error('getCounts:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/supervisor/approved
 * Query params: q (search), page, limit
 */
exports.getAcceptedVisitors = async (req, res) => {
  try {
    const { q, page = 1, limit = 50 } = req.query;
    const filter = { status: 'accepted' };

    if (q) {
      filter.$or = [
        { visitorName: new RegExp(q, 'i') },
        { visitorOrganization: new RegExp(q, 'i') },
        { visitPurpose: new RegExp(q, 'i') }
      ];
    }

    const visitors = await VisitorRequest.find(filter)
      .populate('employeeId', 'name email phone')
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10))
      .sort({ visitDate: 1, visitTime: 1 });

    const total = await VisitorRequest.countDocuments(filter);
    return res.json({ success: true, visitors, total });
  } catch (err) {
    console.error('getAcceptedVisitors:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/supervisor/gatepass/:requestId
 * Body: { gateNumber, timeSlot }
 * Creates a GatePass (if model exists) and links gatePassId on the request.
 */
exports.createGatePass = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { gateNumber, timeSlot } = req.body;

    const request = await VisitorRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, error: 'Request not found' });

    let gp = null;
    if (GatePass) {
      gp = await GatePass.create({
        visitorRequest: request._id,
        gateNumber,
        timeSlot,
        issuedBy: req.user?.id || null,
        issuedAt: new Date()
      });
      request.gatePassId = gp._id;
    } else {
      // If GatePass model isn't present, embed gate info into history (or create fields if desired)
      request.gatePassId = request.gatePassId || null;
    }

    await request.save();
    await pushHistory(request, 'gatepass-issued', req.user?.id || null, `gate:${gateNumber || ''} slot:${timeSlot || ''}`);

    return res.json({ success: true, gatePass: gp, request });
  } catch (err) {
    console.error('createGatePass:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/supervisor/checkin/:requestId
 * Marks checkedIn, sets checkInAt, appends history
 */
exports.checkInVisitor = async (req, res) => {
  try {
    const { requestId } = req.params;
    const request = await VisitorRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, error: 'Request not found' });

    if (request.checkedIn) {
      return res.status(400).json({ success: false, error: 'Visitor already checked in' });
    }

    request.checkedIn = true;
    request.checkInAt = new Date();
    await request.save();

    await pushHistory(request, 'checked-in', req.user?.id || null, null);
    return res.json({ success: true, request });
  } catch (err) {
    console.error('checkInVisitor:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/supervisor/checkout/:requestId
 * Marks checkedOut, sets checkOutAt, sets status completed, appends history
 */
exports.checkOutVisitor = async (req, res) => {
  try {
    const { requestId } = req.params;
    const request = await VisitorRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, error: 'Request not found' });

    if (!request.checkedIn) {
      return res.status(400).json({ success: false, error: 'Visitor not checked in' });
    }
    if (request.checkedOut) {
      return res.status(400).json({ success: false, error: 'Visitor already checked out' });
    }

    request.checkedOut = true;
    request.checkOutAt = new Date();
    request.status = 'completed';
    await request.save();

    await pushHistory(request, 'checked-out', req.user?.id || null, null);
    return res.json({ success: true, request });
  } catch (err) {
    console.error('checkOutVisitor:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/supervisor/reschedule/:requestId
 * Body: { newDate, newTime, reason }
 * Updates visitDate/visitTime, sets status to 'pending' (so admin can re-approve) and logs history
 */
exports.rescheduleVisit = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { newDate, newTime, reason } = req.body;

    const request = await VisitorRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, error: 'Request not found' });

    if (newDate) request.visitDate = new Date(newDate);
    if (newTime) request.visitTime = newTime;
    // Choose behaviour: set to 'pending' for admin re-approval OR remain 'accepted' and set a flag.
    request.status = 'pending';
    // Use rejectionReason temporarily to hold reason OR keep as-is; better to push to history
    await request.save();

    await pushHistory(request, 'rescheduled', req.user?.id || null, reason || null);
    return res.json({ success: true, request });
  } catch (err) {
    console.error('rescheduleVisit:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/supervisor/history
 * Query params: q, employeeId, from, to, page, limit
 */
exports.getVisitorHistory = async (req, res) => {
  try {
    const { q, employeeId, from, to, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (q) {
      filter.$or = [
        { visitorName: new RegExp(q, 'i') },
        { visitorOrganization: new RegExp(q, 'i') },
        { visitPurpose: new RegExp(q, 'i') }
      ];
    }
    if (employeeId) filter.employeeId = employeeId;
    if (from || to) filter.visitDate = {};
    if (from) filter.visitDate.$gte = new Date(from);
    if (to) filter.visitDate.$lte = new Date(to);

    const results = await VisitorRequest.find(filter)
      .populate('employeeId', 'name email phone')
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10))
      .sort({ visitDate: -1 });

    const total = await VisitorRequest.countDocuments(filter);
    return res.json({ success: true, results, total });
  } catch (err) {
    console.error('getVisitorHistory:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

