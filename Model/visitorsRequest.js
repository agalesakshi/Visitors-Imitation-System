// models/VisitorRequest.js
const mongoose = require('mongoose');

const HistoryEntrySchema = new mongoose.Schema({
  action: { type: String, required: true },         // e.g., 'created', 'accepted', 'rescheduled', 'checked-in', 'checked-out', 'gatepass-issued'
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // actor (admin/supervisor/employee) - optional
  reason: { type: String, default: '' },            // optional reason
  at: { type: Date, default: Date.now }
}, { _id: false });

const visitorRequestSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  visitorName: String,
  visitorEmail: String,
  visitorPhone: String,
  visitorOrganization: String,
  visitPurpose: String,
  visitDate: Date,
  visitTime: String,
  idProof: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed'],
    default: 'pending'
  },
  rejectionReason: String,
  checkedIn: { type: Boolean, default: false },
  checkedOut: { type: Boolean, default: false },

  // --- Backwards-compatible additions (safe defaults) ---
  history: { type: [HistoryEntrySchema], default: [] },      // audit trail (non-breaking)
  gatePassId: { type: mongoose.Schema.Types.ObjectId, ref: 'GatePass', default: null }, // optional link
  checkInAt: { type: Date, default: null },
  checkOutAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('VisitorRequest', visitorRequestSchema);
