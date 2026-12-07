const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const ActivityLog = require('../models/ActivityLog');

// GET /api/complaints/:id/history
exports.getHistory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid complaint id' });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'REQUESTER' && complaint.requesterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only view history of your own complaints' });
    }

    const history = await ActivityLog.find({ complaintId: complaint._id })
      .populate('actorId', 'name role')
      .sort({ createdAt: 1 });

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
