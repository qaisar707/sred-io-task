import mongoose from 'mongoose';

const githubIntegrationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  integrationStatus: {
    type: String,
    enum: ['active', 'removed', 'error'],
    default: 'active'
  },
  lastSyncedAt: Date,
  syncErrors: [{
    error: String,
    timestamp: Date
  }]
}, {
  timestamps: true
});

export default mongoose.model('GithubIntegration', githubIntegrationSchema);
    