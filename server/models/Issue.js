import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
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
  title: { type: String, index: 'text' },
  user: mongoose.Schema.Types.Mixed,
  labels: [mongoose.Schema.Types.Mixed],
  state: { type: String, index: true },
  locked: Boolean,
  assignee: mongoose.Schema.Types.Mixed,
  assignees: [mongoose.Schema.Types.Mixed],
  milestone: mongoose.Schema.Types.Mixed,
  comments: Number,
  created_at: Date,
  updated_at: Date,
  closed_at: Date,
  author_association: String,
  body: { type: String, index: 'text' },
  reactions: mongoose.Schema.Types.Mixed,
  timeline_url: String,
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

issueSchema.index({ userId: 1, organizationLogin: 1, repositoryName: 1, number: 1 }, { unique: true });
issueSchema.index({ title: 'text', body: 'text' });

export default mongoose.model('Issue', issueSchema);
