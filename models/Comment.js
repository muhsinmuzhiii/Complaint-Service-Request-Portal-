const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true
  },
  visibility: {
    type: String,
    enum: ['PUBLIC', 'INTERNAL'],
    default: 'PUBLIC'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

commentSchema.index({ complaintId: 1 });

module.exports = mongoose.model('Comment', commentSchema);