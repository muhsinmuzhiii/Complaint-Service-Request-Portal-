const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  updateStatus,
  assignComplaint
} = require('../controllers/complaintController');
const { addComment, getComments } = require('../controllers/commentController');
const { getHistory } = require('../controllers/historyController');

router.post('/', auth, requireRole('REQUESTER'), createComplaint);
router.get('/', auth, getComplaints);
router.get('/:id', auth, getComplaintById);
router.put('/:id', auth, updateComplaint);
router.patch('/:id/status', auth, requireRole('SUPPORT'), updateStatus);
router.patch('/:id/assign', auth, requireRole('SUPPORT'), assignComplaint);
router.post('/:id/comments', auth, addComment);
router.get('/:id/comments', auth, getComments);
router.get('/:id/history', auth, getHistory);

module.exports = router;