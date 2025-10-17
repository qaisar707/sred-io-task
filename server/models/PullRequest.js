import mongoose from 'mongoose';

const pullRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  organizationLogin: { type: String, required: true, index: true },
  repositoryName: { type: String, required: true, index: true },
  id: { type: Number, required: true },
  node_id: String,
  number: { type: Number, required: true, index: true },
  state: { type: String, index: true },
  locked: Boolean,
  title: { type: String, index: 'text' },
  user: mongoose.Schema.Types.Mixed,
  body: { type: String, index: 'text' },
  created_at: Date,
  updated_at: Date,
  closed_at: Date,
  merged_at: Date,
  merge_commit_sha: String,
  assignee: mongoose.Schema.Types.Mixed,
  assignees: [mongoose.Schema.Types.Mixed],
  requested_reviewers: [mongoose.Schema.Types.Mixed],
  labels: [mongoose.Schema.Types.Mixed],
  milestone: mongoose.Schema.Types.Mixed,
  draft: Boolean,
  head: mongoose.Schema.Types.Mixed,
  base: mongoose.Schema.Types.Mixed,
  author_association: String,
  merged: Boolean,
  mergeable: Boolean,
  comments: Number,
  review_comments: Number,
  commits: Number,
  additions: Number,
  deletions: Number,
  changed_files: Number,
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

pullRequestSchema.index({ userId: 1, organizationLogin: 1, repositoryName: 1, number: 1 }, { unique: true });
pullRequestSchema.index({ title: 'text', body: 'text' });

export default mongoose.model('PullRequest', pullRequestSchema);
