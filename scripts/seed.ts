import { db } from "../server/db";
import { 
  users, 
  journals, 
  questions, 
  answers, 
  articles, 
  resources, 
  communities, 
  comments 
} from "../shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function main() {
  console.log("Starting seed process...");

  try {
    // Check if users table already has data
    const existingUsers = await db.select().from(users).limit(1);
    
    if (existingUsers.length > 0) {
      console.log("Database already has data, skipping seed.");
      return;
    }

    console.log("Creating admin user...");
    // Create admin user
    const [adminUser] = await db.insert(users).values({
      username: "admin",
      email: "admin@mindelix.com",
      password: await hashPassword("password"),
      fullName: "Admin User",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    console.log("Creating sample content...");

    // Create a sample community
    const [community] = await db.insert(communities).values({
      name: "Cognitive Psychology",
      description: "A community focused on cognitive psychology topics, theories, and research.",
      category: "Academic",
      creatorId: adminUser.id,
      members: 1,
      membersCount: 1,
      tags: ["cognitive", "psychology", "research"],
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    // Create a sample article
    await db.insert(articles).values({
      title: "Understanding Cognitive Biases in Decision Making",
      content: "Cognitive biases are systematic patterns of deviation from norm or rationality in judgment. They are often studied in psychology and behavioral economics. There are many types of cognitive biases...",
      summary: "An exploration of how cognitive biases affect our decision making processes",
      category: "Cognitive Psychology",
      type: "article",
      userId: adminUser.id,
      tags: ["cognition", "biases", "decision-making"],
      visibility: "public",
      views: 12,
      likes: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create a sample question
    const [question] = await db.insert(questions).values({
      title: "How do cognitive biases affect clinical assessments?",
      content: "I'm curious about how cognitive biases might affect clinical psychologists during assessments. Are there specific biases that are more common in clinical settings?",
      category: "Clinical Psychology",
      userId: adminUser.id,
      tags: ["clinical", "assessment", "biases"],
      isAnonymous: false,
      status: "open",
      views: 8,
      upvotes: 3,
      downvotes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    // Create an answer to the question
    await db.insert(answers).values({
      content: "Confirmation bias is particularly prevalent in clinical settings. Clinicians may tend to look for evidence that confirms their initial diagnostic impressions while overlooking contradictory information. Another common bias is availability bias, where recent or memorable cases influence current assessments...",
      userId: adminUser.id,
      questionId: question.id,
      isAccepted: true,
      isExpertAnswer: true,
      upvotes: 2,
      downvotes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create a sample resource
    await db.insert(resources).values({
      title: "Cognitive Psychology: A Comprehensive Guide",
      description: "A thorough textbook covering all aspects of cognitive psychology, from perception to complex decision making.",
      type: "book",
      category: "Cognitive Psychology",
      contributorId: adminUser.id,
      author: "John Smith, PhD",
      difficulty: "intermediate",
      tags: ["textbook", "cognition", "comprehensive"],
      url: "https://example.com/cognitive-psych-book",
      views: 15,
      likes: 7,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create a sample journal entry
    await db.insert(journals).values({
      title: "Reflections on Therapeutic Approaches",
      content: "Today I've been reflecting on the various therapeutic approaches I've studied and their effectiveness in different contexts...",
      privacy: "private",
      userId: adminUser.id,
      mood: "thoughtful",
      tags: ["therapy", "reflection", "professional-development"],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("Seed completed successfully!");
  } catch (error) {
    console.error("Error during seed process:", error);
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });