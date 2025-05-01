/**
 * Cleanup Unverified Users Script
 * 
 * This script cleans up unverified users and their related data from the database.
 * These are users that were created before the in-memory pending users system was implemented.
 */

import { db } from "../server/db";
import { users } from "../shared/schema";
import { eq, inArray } from "drizzle-orm";

async function cleanupUnverifiedUsers() {
  console.log("Starting cleanup of unverified users...");

  // Get all unverified users
  const unverifiedUsers = await db.select({
    id: users.id,
    username: users.username,
    email: users.email,
    createdAt: users.createdAt
  }).from(users).where(eq(users.isConfirmed, false));

  if (unverifiedUsers.length === 0) {
    console.log("No unverified users found. Cleanup complete.");
    return;
  }

  console.log(`Found ${unverifiedUsers.length} unverified users:`);
  unverifiedUsers.forEach(user => {
    console.log(`ID: ${user.id}, Username: ${user.username}, Email: ${user.email}, Created: ${user.createdAt}`);
  });

  // Get array of user IDs
  const userIds = unverifiedUsers.map(user => user.id);

  // Begin a transaction for the deletion process
  try {
    await db.transaction(async (tx) => {
      // Delete records from user_activities (largest table first)
      console.log("Deleting user activities...");
      await tx.execute(`DELETE FROM user_activities WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from user_interactions
      console.log("Deleting user interactions...");
      await tx.execute(`DELETE FROM user_interactions WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from journal_images
      console.log("Deleting journal images...");
      await tx.execute(`DELETE FROM journal_images WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from journal_analyses
      console.log("Deleting journal analyses...");
      await tx.execute(`DELETE FROM journal_analyses WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from journals
      console.log("Deleting journals...");
      await tx.execute(`DELETE FROM journals WHERE user_id IN (${userIds.join(',')})`);
      
      // Delete records from weekly_summaries
      console.log("Deleting weekly summaries...");
      await tx.execute(`DELETE FROM weekly_summaries WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from psych_test_results
      console.log("Deleting psych test results...");
      await tx.execute(`DELETE FROM psych_test_results WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from answers
      console.log("Deleting answers...");
      await tx.execute(`DELETE FROM answers WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from comments
      console.log("Deleting comments...");
      await tx.execute(`DELETE FROM comments WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from questions
      console.log("Deleting questions...");
      await tx.execute(`DELETE FROM questions WHERE user_id IN (${userIds.join(',')})`);

      // Delete records from articles
      console.log("Deleting articles...");
      await tx.execute(`DELETE FROM articles WHERE user_id IN (${userIds.join(',')})`);

      // Finally, delete the unverified users
      console.log("Deleting unverified users...");
      await tx.delete(users).where(inArray(users.id, userIds));

      console.log(`Successfully deleted ${unverifiedUsers.length} unverified users and all related data.`);
    });
  } catch (error) {
    console.error("Error during unverified users cleanup:", error);
    throw error;
  }
}

async function main() {
  try {
    await cleanupUnverifiedUsers();
    process.exit(0);
  } catch (error) {
    console.error("Script failed with error:", error);
    process.exit(1);
  }
}

main();
