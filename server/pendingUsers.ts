/**
 * Temporary storage for user registrations pending email verification
 * This avoids storing users in the database until they verify their email
 */

import { InsertUser } from '@shared/schema';
import { randomBytes } from 'crypto';

interface PendingUser extends Omit<InsertUser, 'confirmationToken' | 'confirmationExpires' | 'isConfirmed'> {
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

// In-memory storage for pending registrations
const pendingUsersByToken: Map<string, PendingUser> = new Map();
const pendingUsersByEmail: Map<string, PendingUser> = new Map();
const pendingUsersByUsername: Map<string, PendingUser> = new Map();

// For debugging only - do not use in production
export function getAllPendingUsers(): PendingUser[] {
  return Array.from(pendingUsersByToken.values());
}

// Generate a secure verification token
export function generateVerificationToken(): { token: string; expiresAt: Date } {
  const token = randomBytes(32).toString('hex');
  
  // Token valid for 24 hours
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);
  
  return { token, expiresAt };
}

// Store a pending registration
export function storePendingUser(userData: Omit<InsertUser, 'confirmationToken' | 'confirmationExpires' | 'isConfirmed'>): { token: string; expiresAt: Date; } {
  // Create a verification token
  const { token, expiresAt } = generateVerificationToken();
  
  // Store pending user with token
  const pendingUser: PendingUser = {
    ...userData,
    token,
    expiresAt,
    createdAt: new Date()
  };
  
  // Store in all lookup maps
  pendingUsersByToken.set(token, pendingUser);
  pendingUsersByEmail.set(userData.email.toLowerCase(), pendingUser);
  pendingUsersByUsername.set(userData.username.toLowerCase(), pendingUser);
  
  // Debug logs
  console.log(`DEBUG: Stored pending user ${userData.username}`);
  console.log(`DEBUG: Current pending users count: ${pendingUsersByToken.size}`);
  console.log(`DEBUG: Current email maps count: ${pendingUsersByEmail.size}`);
  
  return { token, expiresAt };
}

// Get a pending user by verification token
export function getPendingUserByToken(token: string): PendingUser | undefined {
  const pendingUser = pendingUsersByToken.get(token);
  
  // Check if the token has expired
  if (pendingUser && pendingUser.expiresAt < new Date()) {
    // Token has expired, clean up the pending user
    removePendingUser(pendingUser);
    return undefined;
  }
  
  return pendingUser;
}

// Get a pending user by email
export function getPendingUserByEmail(email: string): PendingUser | undefined {
  return pendingUsersByEmail.get(email.toLowerCase());
}

// Get a pending user by username
export function getPendingUserByUsername(username: string): PendingUser | undefined {
  return pendingUsersByUsername.get(username.toLowerCase());
}

// Remove a pending user (used after verification or expiration)
export function removePendingUser(pendingUser: PendingUser): void {
  pendingUsersByToken.delete(pendingUser.token);
  pendingUsersByEmail.delete(pendingUser.email.toLowerCase());
  pendingUsersByUsername.delete(pendingUser.username.toLowerCase());
}

// Update token for an existing pending user
export function refreshPendingUserToken(email: string): { token: string; expiresAt: Date } | undefined {
  const pendingUser = getPendingUserByEmail(email.toLowerCase());
  
  if (!pendingUser) {
    return undefined;
  }
  
  // Remove old token entry
  pendingUsersByToken.delete(pendingUser.token);
  
  // Create a new token
  const { token, expiresAt } = generateVerificationToken();
  
  // Update the pending user
  pendingUser.token = token;
  pendingUser.expiresAt = expiresAt;
  
  // Update token map
  pendingUsersByToken.set(token, pendingUser);
  
  return { token, expiresAt };
}

// Clean up expired pending users (should be called periodically)
export function cleanupExpiredPendingUsers(): void {
  const now = new Date();
  
  // Check all pending users by token
  for (const [token, pendingUser] of pendingUsersByToken.entries()) {
    if (pendingUser.expiresAt < now) {
      removePendingUser(pendingUser);
    }
  }
}

// Schedule cleanup every hour
setInterval(cleanupExpiredPendingUsers, 60 * 60 * 1000);
