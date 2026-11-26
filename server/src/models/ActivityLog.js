const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  actorName: { type: String, required: true },
  actorEmail: { type: String, required: true },
  actorRole: { type: String, enum: ["user", "admin"], required: true },
  activityType: { type: String, required: true, index: true },
  description: { type: String, required: true },
  entityId: { type: mongoose.Schema.Types.Mixed, default: null }
}, { timestamps: true });

module.exports = mongoose.model("ActivityLog", activitySchema);
