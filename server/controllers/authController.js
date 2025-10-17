import passport from '../helpers/passport.js';

class AuthController {
  githubAuth(req, res, next) {
    passport.authenticate('github', { scope: ['user', 'repo', 'read:org'] })(req, res, next);
  }

  githubCallback(req, res, next) {
    passport.authenticate('github', (err, user, info) => {
      if (err) {
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}?error=auth_failed`);
      }
      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}?error=no_user`);
      }
      
      req.logIn(user, (err) => {
        if (err) {
          return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}?error=login_failed`);
        }
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}?auth=success`);
      });
    })(req, res, next);
  }

  authSuccess(req, res) {
    res.json({
      success: true,
      message: 'Authentication successful',
      user: {
        id: req.user._id,
        username: req.user.username,
        displayName: req.user.displayName,
        email: req.user.email,
        avatarUrl: req.user.avatarUrl
      }
    });
  }
  authFailure(req, res) {
    res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }

  logout(req, res) {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ message: 'Logged out successfully' });
    });
  }

  getCurrentUser(req, res) {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    res.json({
      user: {
        id: req.user._id,
        githubId: req.user.githubId,
        username: req.user.username,
        displayName: req.user.displayName,
        email: req.user.email,
        avatarUrl: req.user.avatarUrl,
        profileUrl: req.user.profileUrl,
        bio: req.user.bio,
        company: req.user.company,
        location: req.user.location,
        blog: req.user.blog,
        publicRepos: req.user.publicRepos,
        publicGists: req.user.publicGists,
        followers: req.user.followers,
        following: req.user.following,
        lastSyncedAt: req.user.lastSyncedAt
      }
    });
  }
}

export default new AuthController();
