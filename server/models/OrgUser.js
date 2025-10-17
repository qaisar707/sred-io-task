import mongoose from 'mongoose';

const orgUserSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  organizationLogin: { type: String, required: true, index: true },
  login: { type: String, required: true, index: true },
  id: { type: Number, required: true },
  node_id: String,
  avatar_url: String,
  gravatar_id: String,
  url: String,
  html_url: String,
  type: String,
  site_admin: Boolean,
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

orgUserSchema.index({ userId: 1, organizationLogin: 1, login: 1 }, { unique: true });

export default mongoose.model('OrgUser', orgUserSchema);
