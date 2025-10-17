import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.js';
import dotenv from 'dotenv';
dotenv.config();

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_ID !== 'your_github_client_id_here') {
  passport.use(new GitHubStrategy({
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      scope: ['user', 'repo', 'read:org']
    },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ githubId: profile.id });

      if (user) {
        user.accessToken = accessToken;
        user.refreshToken = refreshToken;
        user.username = profile.username;
        user.email = profile.emails?.[0]?.value || profile._json.email;
        user.profileUrl = profile.profileUrl;
        user.company = profile._json.company;
        user.publicRepos = profile._json.public_repos;
        user.publicGists = profile._json.public_gists;
        user.lastSyncedAt = new Date();

        await user.save();
      } else {

        user = await User.create({
          githubId: profile.id,
          username: profile.username,
          email: profile.emails?.[0]?.value || profile._json.email,
          profileUrl: profile.profileUrl,
          company: profile._json.company,
          publicRepos: profile._json.public_repos,
          publicGists: profile._json.public_gists,
          accessToken,
          refreshToken,
          lastSyncedAt: new Date()
        });
      }

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
  ));
} else {
  console.warn('WARNING: GitHub OAuth not configured. Please add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env file');
}

export default passport;
