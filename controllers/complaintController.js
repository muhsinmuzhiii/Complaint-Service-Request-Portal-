const Complaint = require('../models/Complaint');
const logActivity = require('../utils/logActivity');

// POST /api/complaints  (REQUESTER)
exports.createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body || {};

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description and category are required' });
    }

    const count = await Complaint.countDocuments();
    const complaintNumber = 'CMP-' + String(count + 1).padStart(4, '0');

    const complaint = await Complaint.create({
      complaintNumber,
      title,
      description,
      category,
      requesterId: req.user.id
    });

    await logActivity(complaint._id, req.user.id, 'CREATED', '', 'Open');

    res.status(201).json(complaint);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints
exports.getComplaints = async (req, res) => {
  try {
    const { search, status, category, priority, from, to } = req.query;
    const filter = {};

    // Requester ku swantham complaints mathram
    if (req.user.role === 'REQUESTER') {
      filter.requesterId = req.user.id;
    }

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    if (search) {
      filter.$or = [
        { complaintNumber: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } }
      ];
    }

    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to + 'T23:59:59.999Z');
    }

    const complaints = await Complaint.find(filter)
      .populate('requesterId', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};