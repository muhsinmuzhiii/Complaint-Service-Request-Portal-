const ActivityLog = require('../models/ActivityLog');

module.exports = (complaintId, actorId, action, oldValue = '', newValue = '') => {
  return ActivityLog.create({
    complaintId,
    actorId,
    action,
    oldValue,
    newValue
  });
};