import User from '../models/User.js';

class UserRepository {
  async findById(id) {
    return await User.findById(id);
  }

  async findByGithubId(githubId) {
    return await User.findOne({ githubId });
  }

  async create(userData) {
    return await User.create(userData);
  }

  async update(id, userData) {
    return await User.findByIdAndUpdate(id, userData, { new: true });
  }

  async delete(id) {
    return await User.findByIdAndDelete(id);
  }
}

export default new UserRepository();
