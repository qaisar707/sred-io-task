import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  githubId: {
    type: String,
    required: true,
    unique: true
  },
  username: {
    type: String,
    required: true
  },
  displayName: String,
  email: String,
  avatarUrl: String,
  profileUrl: String,
  bio: String,
  company: String,
  location: String,
  blog: String,
  publicRepos: Number,
  publicGists: Number,
  followers: Number,
  following: Number,
  createdAt: Date,
  updatedAt: Date,
  accessToken: {
    type: String,
    required: true
  },
  refreshToken: String,
  lastSyncedAt: Date
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);
