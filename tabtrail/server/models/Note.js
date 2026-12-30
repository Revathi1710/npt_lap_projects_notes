const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    intent: { type: String, required: true, trim: true, maxlength: 200 },
    url: { type: String, required: true },
    title: { type: String, default: '' },
    favicon: { type: String, default: '' },
    status: { type: String, enum: ['active', 'done', 'snoozed'], default: 'active' },
    snoozeUntil: { type: Date, default: null },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

noteSchema.index({ user: 1, intent: 'text', title: 'text' });

module.exports = mongoose.model('Note', noteSchema);
