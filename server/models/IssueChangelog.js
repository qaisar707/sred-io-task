import mongoose from 'mongoose';

const issueChangelogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  organizationLogin: { type: String, required: true, index: true },
  repositoryName: { type: String, required: true, index: true },
  issueNumber: { type: Number, required: true, index: true },
  id: { type: Number, required: true },
  node_id: String,
  url: String,
  actor: mongoose.Schema.Types.Mixed,
  event: { type: String, index: true },
  commit_id: String,
  commit_url: String,
  created_at: Date,
  label: mongoose.Schema.Types.Mixed,
  assignee: mongoose.Schema.Types.Mixed,
  assigner: mongoose.Schema.Types.Mixed,
  milestone: mongoose.Schema.Types.Mixed,
  rename: mongoose.Schema.Types.Mixed,
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

issueChangelogSchema.index({ userId: 1, organizationLogin: 1, repositoryName: 1, issueNumber: 1, id: 1 }, { unique: true });

export default mongoose.model('IssueChangelog', issueChangelogSchema);
