import { db } from "../server/db";
import { resources } from "../shared/schema";
import { sql, eq } from "drizzle-orm";

async function seedGeneralResources() {
  try {
    console.log("Seeding general resources...");
    
    // Initial general resources
    const generalResources = [
      {
        title: "The Psychology of Mindfulness",
        description: "A comprehensive guide to understanding mindfulness practices and their benefits for mental health and emotional well-being.",
        type: "article",
        url: "https://www.apa.org/topics/mindfulness",
        coverImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "American Psychological Association",
        contributorId: 1,
        tags: ["mindfulness", "mental health", "well-being", "meditation"],
        category: "well-being",
        difficulty: "beginner",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "Cognitive Behavioral Therapy: Principles and Practice",
        description: "An in-depth exploration of CBT techniques, how they work, and their effectiveness for treating various psychological conditions.",
        type: "book",
        url: "https://www.cambridge.org/core/books/cognitive-behavior-therapy/ED519A1409482D1E100743CADB39522A",
        coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Judith S. Beck",
        contributorId: 1,
        tags: ["CBT", "therapy", "clinical", "practice"],
        category: "clinical",
        difficulty: "intermediate",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "Understanding the Neuroscience of Sleep",
        description: "A video lecture on the brain mechanisms involved in sleep, dreaming, and how sleep affects mental health and cognitive function.",
        type: "video",
        url: "https://www.youtube.com/watch?v=QL0FE8Nnadw",
        coverImage: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Dr. Matthew Walker",
        contributorId: 1,
        tags: ["sleep", "neuroscience", "brain", "health"],
        category: "neuroscience",
        difficulty: "intermediate",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "Anxiety Management Toolkit",
        description: "A collection of practical tools and worksheets for managing anxiety, including breathing exercises, thought records, and exposure hierarchies.",
        type: "tool",
        url: "https://www.psychologytools.com/anxiety/",
        coverImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Psychology Tools",
        contributorId: 1,
        tags: ["anxiety", "tools", "worksheets", "self-help"],
        category: "clinical",
        difficulty: "beginner",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "The Body Keeps the Score: Brain, Mind, and Body in the Healing of Trauma",
        description: "A groundbreaking approach to trauma treatment that explains how trauma literally reshapes the brain and body, compromising sufferers' capacities for pleasure, engagement, self-control, and trust.",
        type: "book",
        url: "https://www.penguinrandomhouse.com/books/313183/the-body-keeps-the-score-by-bessel-van-der-kolk-md/",
        coverImage: "https://images.unsplash.com/photo-1519682577862-22b62b24e493?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Bessel van der Kolk",
        contributorId: 1,
        tags: ["trauma", "PTSD", "neuroscience", "therapy"],
        category: "clinical",
        difficulty: "intermediate",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "Positive Psychology Exercises for Daily Practice",
        description: "A collection of science-based exercises and interventions from positive psychology that can be incorporated into daily routines to enhance well-being.",
        type: "article",
        url: "https://positivepsychology.com/daily-exercises/",
        coverImage: "https://images.unsplash.com/photo-1472920137207-bb26f16a09fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Positive Psychology Center",
        contributorId: 1,
        tags: ["positive psychology", "well-being", "happiness", "exercises"],
        category: "well-being",
        difficulty: "beginner",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "Psychological First Aid: Mental Health Response to Disasters",
        description: "A guide to providing psychological first aid to individuals experiencing crisis events or disasters, with practical intervention strategies.",
        type: "tool",
        url: "https://www.nctsn.org/treatments-and-practices/psychological-first-aid-and-skills-for-psychological-recovery",
        coverImage: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "National Child Traumatic Stress Network",
        contributorId: 1,
        tags: ["crisis", "disaster", "mental health", "first aid"],
        category: "clinical",
        difficulty: "intermediate",
        language: "English",
        source: "general",
        createdAt: new Date()
      },
      {
        title: "The Science of Happiness: What Psychology Teaches Us About the Good Life",
        description: "A video lecture exploring the research on happiness, life satisfaction, and how psychological findings can be applied to enhance quality of life.",
        type: "video",
        url: "https://www.youtube.com/watch?v=8KkKuTCFvzI",
        coverImage: "https://images.unsplash.com/photo-1526817575615-7685a7fdfcb7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Dr. Laurie Santos",
        contributorId: 1,
        tags: ["happiness", "positive psychology", "well-being", "science"],
        category: "well-being",
        difficulty: "beginner",
        language: "English",
        source: "general",
        createdAt: new Date()
      }
    ];
    
    // Check if we already have general resources
    const existingCount = await db.select({ count: sql`count(*)` }).from(resources).where(eq(resources.source, "general"));
    const count = Number(existingCount[0].count);
    
    console.log(`Found ${count} existing general resources in the database.`);
    
    // Only delete existing general resources - leave the neuropsychology resources intact
    console.log("Clearing existing general resources to add fresh general resources...");
    await db.delete(resources).where(eq(resources.source, "general"));
    
    // Insert the resources
    for (const resource of generalResources) {
      await db.insert(resources).values(resource);
    }
    
    console.log(`Successfully added ${generalResources.length} general resources.`);
  } catch (error) {
    console.error('Error seeding general resources:', error);
  }
}

// Run the seed function
seedGeneralResources().then(() => {
  console.log('Seed completed.');
  process.exit(0);
}).catch(error => {
  console.error('Seed failed:', error);
  process.exit(1);
});