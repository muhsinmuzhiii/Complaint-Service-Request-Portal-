const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const logActivity = require('../utils/logActivity');
const User = require('../models/User');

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

// GET /api/complaints/:id
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid complaint id' });
    }

    const complaint = await Complaint.findById(id)
      .populate('requesterId', 'name email')
      .populate('assignedTo', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (
      req.user.role === 'REQUESTER' &&
      complaint.requesterId._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'You can only view your own complaints' });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/complaints/:id
exports.updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid complaint id' });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const isRequester = req.user.role === 'REQUESTER';

    if (isRequester && complaint.requesterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own complaints' });
    }

    if (complaint.status === 'Closed') {
      return res.status(400).json({ message: 'Closed complaint cannot be edited. Reopen it first.' });
    }

    if (isRequester && complaint.status !== 'Open') {
      return res.status(400).json({ message: 'You can edit a complaint only while it is Open' });
    }

    const { title, description, category, priority } = req.body || {};

    if (priority !== undefined && isRequester) {
      return res.status(403).json({ message: 'Only support staff can change priority' });
    }

    if (title !== undefined) complaint.title = title;
    if (description !== undefined) complaint.description = description;
    if (category !== undefined) complaint.category = category;

    let oldPriority = null;
    if (priority !== undefined && priority !== complaint.priority) {
      oldPriority = complaint.priority;
      complaint.priority = priority;
    }

    await complaint.save();

    if (oldPriority) {
      await logActivity(complaint._id, req.user.id, 'PRIORITY_CHANGED', oldPriority, priority);
    }

    res.json(complaint);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/complaints/:id/status  (SUPPORT)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid complaint id' });
    }

    const allowed = ['Open', 'In Progress', 'Resolved', 'Closed'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ message: 'Status must be one of: ' + allowed.join(', ') });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (complaint.status === status) {
      return res.status(400).json({ message: 'Complaint is already ' + status });
    }

    // Resolved aakkumbol resolution notes venam
    if (status === 'Resolved') {
      const notes = (resolutionNotes || complaint.resolutionNotes || '').trim();
      if (!notes) {
        return res.status(400).json({ message: 'Resolution notes are required to mark as Resolved' });
      }
      complaint.resolutionNotes = notes;
    }

    // Closed aakkaan Resolved aayirikkanam
    if (status === 'Closed' && complaint.status !== 'Resolved') {
      return res.status(400).json({ message: 'Only a Resolved complaint can be Closed' });
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    await complaint.save();

    await logActivity(complaint._id, req.user.id, 'STATUS_CHANGED', oldStatus, status);

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// PATCH /api/complaints/:id/assign  (SUPPORT)
exports.assignComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid complaint id' });
    }

    if (!assignedTo || !mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({ message: 'A valid assignedTo user id is required' });
    }

    const staff = await User.findById(assignedTo);
    if (!staff || staff.role !== 'SUPPORT') {
      return res.status(400).json({ message: 'assignedTo must be a support staff user' });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (complaint.status === 'Closed') {
      return res.status(400).json({ message: 'Closed complaint cannot be assigned. Reopen it first.' });
    }

    const oldAssignee = complaint.assignedTo ? complaint.assignedTo.toString() : '';
    complaint.assignedTo = staff._id;
    await complaint.save();

    await logActivity(complaint._id, req.user.id, 'ASSIGNED', oldAssignee, staff._id.toString());

    const updated = await Complaint.findById(id)
      .populate('requesterId', 'name email')
      .populate('assignedTo', 'name email');

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};