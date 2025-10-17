import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  login: { type: String, required: true, index: true },
  id: { type: Number, required: true },
  node_id: String,
  url: String,
  repos_url: String,
  events_url: String,
  hooks_url: String,
  issues_url: String,
  members_url: String,
  public_members_url: String,
  avatar_url: String,
  description: String,
  name: String,
  company: String,
  blog: String,
  location: String,
  email: String,
  public_repos: Number,
  public_gists: Number,
  followers: Number,
  following: Number,
  created_at: Date,
  updated_at: Date,
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

organizationSchema.index({ userId: 1, login: 1 }, { unique: true });

export default mongoose.model('Organization', organizationSchema);
