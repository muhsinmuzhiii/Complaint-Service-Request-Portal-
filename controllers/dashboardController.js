const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');

// GET /api/dashboard/stats  (SUPPORT)
exports.getStats = async (req, res) => {
  try {
    const { from, to, status } = req.query;
    const filter = {};

    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to + 'T23:59:59.999Z');
    }

    if (status) filter.status = status;

    const userId = new mongoose.Types.ObjectId(req.user.id);

    const [total, open, inProgress, resolved, critical, assignedToMe] = await Promise.all([
      Complaint.countDocuments(filter),
      Complaint.countDocuments({ ...filter, status: 'Open' }),
      Complaint.countDocuments({ ...filter, status: 'In Progress' }),
      Complaint.countDocuments({ ...filter, status: 'Resolved' }),
      Complaint.countDocuments({ ...filter, priority: 'Critical' }),
      Complaint.countDocuments({ ...filter, assignedTo: userId })
    ]);

    res.json({ total, open, inProgress, resolved, critical, assignedToMe });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};