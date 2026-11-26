const ActivityLog = require("../models/ActivityLog");

async function logActivity(req, activityType, description, entityId = null) {
  if (!req.user) return;
  await ActivityLog.create({
    actorName: req.user.name,
    actorEmail: req.user.email,
    actorRole: req.user.role,
    activityType,
    description,
    entityId
  });
}

module.exports = logActivity;
