const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');

const loadComplaint = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid complaint id' });
    return null;
  }

  const complaint = await Complaint.findById(id);
  if (!complaint) {
    res.status(404).json({ message: 'Complaint not found' });
    return null;
  }

  if (req.user.role === 'REQUESTER' && complaint.requesterId.toString() !== req.user.id) {
    res.status(403).json({ message: 'You can only access your own complaints' });
    return null;
  }

  return complaint;
};

// POST /api/complaints/:id/comments
exports.addComment = async (req, res) => {
  try {
    const complaint = await loadComplaint(req, res);
    if (!complaint) return;

    const { message, visibility } = req.body || {};

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    let finalVisibility = 'PUBLIC';
    if (req.user.role === 'SUPPORT' && visibility === 'INTERNAL') {
      finalVisibility = 'INTERNAL';
    }

    const comment = await Comment.create({
      complaintId: complaint._id,
      authorId: req.user.id,
      message: message.trim(),
      visibility: finalVisibility
    });

    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints/:id/comments
exports.getComments = async (req, res) => {
  try {
    const complaint = await loadComplaint(req, res);
    if (!complaint) return;

    const filter = { complaintId: complaint._id };

    if (req.user.role === 'REQUESTER') {
      filter.visibility = 'PUBLIC';
    }

    const comments = await Comment.find(filter)
      .populate('authorId', 'name role')
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};