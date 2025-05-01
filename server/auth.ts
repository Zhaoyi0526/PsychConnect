import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { sendConfirmationEmail } from "./utils/mailer";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

/**
 * Generate a confirmation token and expiration time
 * @returns Object with token and expiration date
 */
function generateConfirmationToken() {
  const token = randomBytes(32).toString('hex');
  const expiresIn = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  const expiresAt = new Date(Date.now() + expiresIn);
  return { token, expiresAt };
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "mindelix-secret-key",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        // User not found - this is common if the user has been deleted
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      console.error('Error deserializing user:', error);
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(req.body.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
      
      // Generate confirmation token
      const { token, expiresAt } = generateConfirmationToken();

      // Create user with confirmation token
      const user = await storage.createUser({
        ...req.body,
        password: await hashPassword(req.body.password),
        confirmationToken: token,
        confirmationExpires: expiresAt,
        isConfirmed: false
      });
      
      // Send confirmation email
      try {
        await sendConfirmationEmail(user.email, token, user.fullName);
        console.log(`Confirmation email sent to ${user.email}`);
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Continue with registration even if email sending fails
      }

      // Return registration success without logging in the user
      // The user will only be logged in after email verification
      const { password, confirmationToken, confirmationExpires, ...safeUser } = user;
        
      res.status(201).json({
        ...safeUser,
        emailVerificationSent: true,
        requiresEmailVerification: true
      });
    } catch (error) {
      console.error('Registration error:', error);
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Check if the user has verified their email
      if (!user.isConfirmed) {
        return res.status(403).json({ 
          message: "Please verify your email before logging in",
          emailVerificationRequired: true,
          email: user.email
        });
      }
      
      req.login(user, (err) => {
        if (err) return next(err);
        
        // Remove sensitive fields from response
        const { password, confirmationToken, confirmationExpires, ...safeUser } = user;
        
        return res.status(200).json({
          ...safeUser,
          emailVerified: user.isConfirmed
        });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Remove sensitive fields from response
    const { password, confirmationToken, confirmationExpires, ...safeUser } = req.user;
    
    res.json({
      ...safeUser,
      emailVerified: req.user.isConfirmed
    });
  });
  
  // Get user by ID (public info only)
  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Return public user info only (exclude password and other sensitive fields)
      const { password, confirmationToken, confirmationExpires, ...publicUserInfo } = user;
      res.status(200).json(publicUserInfo);
    } catch (error) {
      console.error("Error getting user by ID:", error);
      res.status(500).json({ message: "An unexpected error occurred" });
    }
  });
  
  // Email confirmation endpoint
  app.get("/api/confirm", async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ message: "Invalid confirmation token" });
      }
      
      const user = await storage.confirmUserEmail(token);
      
      if (!user) {
        return res.status(400).json({ message: "Token is invalid or expired" });
      }
      
      // If the user is already logged in, update their session
      if (req.isAuthenticated() && req.user?.id === user.id) {
        req.user.isConfirmed = true;
      } else {
        // Otherwise, log the user in automatically
        req.login(user, (err) => {
          if (err) {
            console.error("Auto-login after email confirmation failed:", err);
            // Continue despite login failure - user can still manually log in
          }
        });
      }
      
      // Remove sensitive fields from response
      const { password, confirmationToken, confirmationExpires, ...safeUser } = user;
      
      // Respond with success message and user data
      return res.status(200).json({ 
        message: "Email confirmed successfully",
        emailVerified: true,
        user: safeUser
      });
    } catch (error) {
      console.error("Confirmation error:", error);
      return res.status(500).json({ message: "An error occurred during confirmation" });
    }
  });
  
  // Endpoint to resend verification email
  app.post("/api/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      // Get user by email
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        // For security reasons, don't reveal if the email exists or not
        return res.status(200).json({ message: "If your email is registered, a verification link has been sent" });
      }
      
      // Check if already verified
      if (user.isConfirmed) {
        return res.status(400).json({ message: "Email is already verified" });
      }
      
      // Generate new confirmation token
      const { token, expiresAt } = generateConfirmationToken();
      
      // Update user with new token
      const updatedUser = await storage.updateUserConfirmationToken(user.id, token, expiresAt);
      
      if (!updatedUser) {
        throw new Error("Failed to update user confirmation token");
      }
      
      // Send new confirmation email
      const emailSent = await sendConfirmationEmail(user.email, token, user.fullName || '');
      
      if (!emailSent) {
        throw new Error("Failed to send confirmation email");
      }
      
      return res.status(200).json({ message: "Verification email has been resent" });
    } catch (error) {
      console.error("Resend verification error:", error);
      return res.status(500).json({ message: "An error occurred while resending the verification email" });
    }
  });
}