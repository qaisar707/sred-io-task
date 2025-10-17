import mongoose from 'mongoose';

const repositorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  organizationLogin: { type: String, required: true, index: true },
  id: { type: Number, required: true },
  node_id: String,
  name: { type: String, required: true, index: true },
  full_name: String,
  owner: mongoose.Schema.Types.Mixed,
  private: Boolean,
  html_url: String,
  description: String,
  fork: Boolean,
  url: String,
  created_at: Date,
  updated_at: Date,
  pushed_at: Date,
  git_url: String,
  ssh_url: String,
  clone_url: String,
  homepage: String,
  size: Number,
  stargazers_count: Number,
  watchers_count: Number,
  language: String,
  has_issues: Boolean,
  has_projects: Boolean,
  has_downloads: Boolean,
  has_wiki: Boolean,
  has_pages: Boolean,
  forks_count: Number,
  open_issues_count: Number,
  default_branch: String,
  visibility: String,
  archived: Boolean,
  disabled: Boolean,
  permissions: mongoose.Schema.Types.Mixed,
  topics: [String],
  syncedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

repositorySchema.index({ userId: 1, organizationLogin: 1, name: 1 }, { unique: true });

export default mongoose.model('Repository', repositorySchema);
