import mongoose from 'mongoose';

const commitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  organizationLogin: { type: String, required: true, index: true },
  repositoryName: { type: String, required: true, index: true },
  sha: { type: String, required: true, index: true },
  node_id: String,
  commit: {
    author: {
      name: String,
      email: String,
      date: Date
    },
    committer: {
      name: String,
      email: String,
      date: Date
    },
    message: { type: String, index: 'text' },
    tree: mongoose.Schema.Types.Mixed,
    comment_count: Number
  },
  url: String,
  html_url: String,
  author: mongoose.Schema.Types.Mixed,
  committer: mongoose.Schema.Types.Mixed,
  parents: [mongoose.Schema.Types.Mixed],
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

commitSchema.index({ userId: 1, organizationLogin: 1, repositoryName: 1, sha: 1 }, { unique: true });
commitSchema.index({ 'commit.message': 'text' });

export default mongoose.model('Commit', commitSchema);
