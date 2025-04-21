import { db } from '../db';
import { resourceTopics } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Types for resource topics
interface ResourceTopic {
  title: string;
  source: string;
  publishedAt: Date;
  summary: string;
  typeTag: string;
  content: string;
  originalUrl: string;
}

// Mock data for initial implementation
// In a real implementation, this would use node-cron, rss-parser, axios, and OpenAI
const mockNeuropsychologyResources: ResourceTopic[] = [
  {
    title: "The Neural Basis of Emotional Resilience",
    source: "Journal of Neuropsychology",
    publishedAt: new Date("2025-04-15T08:00:00Z"),
    summary: "New research reveals the brain circuits that help some people cope with stress better than others.",
    typeTag: "Research",
    content: `<p>A groundbreaking study published this week in the Journal of Neuropsychology has identified specific neural circuits that appear to be responsible for emotional resilience in humans.</p>
    <p>The research team, led by Dr. Maya Rodriguez at Stanford University, used high-resolution fMRI to observe brain activity in participants exposed to various stressors, while comparing those who demonstrated high resilience to those who showed signs of emotional distress.</p>
    <p>"We found that individuals with higher emotional resilience had more robust connections between the prefrontal cortex and the amygdala," explains Dr. Rodriguez. "This suggests that top-down regulatory mechanisms may play a crucial role in how people process and recover from stressful experiences."</p>
    <p>The findings could lead to new therapeutic approaches for conditions like PTSD, anxiety disorders, and depression by potentially strengthening these neural pathways through targeted interventions.</p>`,
    originalUrl: "https://example.com/journal-neuropsychology/emotional-resilience",
  },
  {
    title: "Cognitive Flexibility in Aging: New Perspectives",
    source: "Neuropsychology Review",
    publishedAt: new Date("2025-04-14T10:30:00Z"),
    summary: "Study challenges conventional wisdom about cognitive decline, finding that some mental abilities can improve with age.",
    typeTag: "Research",
    content: `<p>A comprehensive review published in Neuropsychology Review challenges the conventional belief that cognitive abilities universally decline with age.</p>
    <p>The meta-analysis, which examined data from over 200 studies conducted in the past decade, found that while processing speed does typically slow down, other cognitive functions like pattern recognition and semantic reasoning can actually improve well into a person's 70s.</p>
    <p>"We're seeing evidence that the aging brain adapts and compensates in fascinating ways," says lead author Dr. James Chen. "Certain types of wisdom and decision-making abilities show improvements that younger adults haven't yet developed."</p>
    <p>These findings have significant implications for how we view aging and could influence everything from workplace policies to healthcare approaches for older adults.</p>`,
    originalUrl: "https://example.com/neuropsychology-review/cognitive-flexibility-aging",
  },
  {
    title: "The Impact of Sleep Quality on Cognitive Performance",
    source: "Sleep Neuropsychology Journal",
    publishedAt: new Date("2025-04-12T09:15:00Z"),
    summary: "New research quantifies the exact cognitive costs of poor sleep, with implications for workplace and academic performance.",
    typeTag: "Research",
    content: `<p>A new study has precisely quantified the cognitive costs of poor sleep quality, finding that even a single night of disrupted sleep can impair cognitive performance by up to 30% on complex tasks.</p>
    <p>The research, conducted at the University of California's Sleep Lab, monitored participants through a series of cognitive challenges after different sleep conditions. The results showed that while simple attention tasks were moderately affected, higher-order functions like creative problem-solving and cognitive flexibility suffered dramatically after poor sleep.</p>
    <p>"What's particularly concerning is how poor sleep impairs our metacognition—our awareness of our own cognitive performance," explains lead researcher Dr. Sarah Williams. "Participants consistently overestimated how well they were performing when sleep-deprived."</p>
    <p>The study suggests that sleep quality should be considered a critical public health issue, with potential implications for everything from workplace safety to academic achievement.</p>`,
    originalUrl: "https://example.com/sleep-neuropsychology/sleep-cognitive-performance",
  },
  {
    title: "Neuroplasticity and Trauma Recovery: Clinical Applications",
    source: "Clinical Neuropsychology Today",
    publishedAt: new Date("2025-04-10T14:45:00Z"),
    summary: "New therapeutic techniques leverage brain plasticity to help patients recover from psychological trauma.",
    typeTag: "Clinical",
    content: `<p>A cutting-edge report published in Clinical Neuropsychology Today outlines how our understanding of neuroplasticity is revolutionizing treatment approaches for trauma recovery.</p>
    <p>The paper details several innovative therapeutic techniques that specifically target the brain's natural ability to form new neural connections, even after severe psychological trauma or PTSD.</p>
    <p>"We're moving beyond the old paradigm of simply managing symptoms," says Dr. Elena Patel, the paper's lead author. "By incorporating interventions that specifically promote positive neuroplasticity, we're seeing recovery patterns that would have been considered remarkable just a decade ago."</p>
    <p>The approaches combine elements of cognitive behavioral therapy with newer modalities like neurofeedback, mindfulness-based interventions, and specific types of sensory integration therapy, all sequenced to maximize the brain's natural healing capabilities.</p>
    <p>Early clinical trials of these integrated protocols show significantly better outcomes than traditional approaches alone, potentially offering hope to millions who struggle with the aftereffects of trauma.</p>`,
    originalUrl: "https://example.com/clinical-neuropsychology/neuroplasticity-trauma-recovery",
  },
  {
    title: "Digital Technologies in Neuropsychological Assessment",
    source: "Applied Neuropsychology",
    publishedAt: new Date("2025-04-09T11:20:00Z"),
    summary: "Review of how AI and digital tools are transforming the accuracy and accessibility of neuropsychological testing.",
    typeTag: "Technology",
    content: `<p>A comprehensive review in Applied Neuropsychology examines how artificial intelligence and digital technologies are revolutionizing neuropsychological assessment practices.</p>
    <p>The paper evaluates dozens of newly developed digital assessment tools, finding that they offer significant advantages in standardization, accessibility, and even cultural adaptation compared to traditional paper-and-pencil tests.</p>
    <p>"The precision of these new tools is remarkable," notes Dr. Marcus Lee, the review's author. "We're seeing AI-enhanced assessments that can detect subtle cognitive changes much earlier than traditional methods, potentially allowing for earlier intervention in conditions like mild cognitive impairment."</p>
    <p>Additionally, the review highlights how remote assessment capabilities are expanding access to specialized neuropsychological services for people in rural or underserved areas.</p>
    <p>While emphasizing that clinical judgment remains essential, the paper suggests that the integration of these technologies represents one of the most significant advances in the field in decades.</p>`,
    originalUrl: "https://example.com/applied-neuropsychology/digital-assessment-tools",
  },
  {
    title: "Social Media's Effects on Adolescent Brain Development",
    source: "Developmental Neuropsychology",
    publishedAt: new Date("2025-04-07T16:30:00Z"),
    summary: "Largest study yet on how social media usage patterns affect brain development in teenagers, with concerning implications.",
    typeTag: "Research",
    content: `<p>The largest longitudinal study to date on social media's impact on adolescent brain development has released its preliminary findings in Developmental Neuropsychology, raising important concerns about certain usage patterns.</p>
    <p>The five-year study, which followed over 4,000 adolescents using both brain imaging and detailed behavioral assessments, found significant associations between specific social media behaviors and alterations in brain regions associated with attention, emotional regulation, and reward processing.</p>
    <p>"We're seeing concerning patterns, particularly with social comparison behaviors and validation-seeking online," explains research director Dr. Jonathan Barnes. "These specific activities, rather than total screen time alone, appear to be associated with structural and functional changes in developing brains."</p>
    <p>The researchers emphasize that not all social media use showed negative associations. Creative expression, information gathering, and certain types of social connection showed either neutral or potentially positive correlations with cognitive development measures.</p>
    <p>The study recommends more nuanced approaches to adolescent social media use rather than simple time-based restrictions.</p>`,
    originalUrl: "https://example.com/developmental-neuropsychology/social-media-brain-development",
  },
  {
    title: "Nutritional Psychiatry: The Gut-Brain Connection",
    source: "Nutritional Neuropsychology",
    publishedAt: new Date("2025-04-05T13:10:00Z"),
    summary: "Emerging field examines how dietary patterns directly influence mental health through the gut-brain axis.",
    typeTag: "Nutrition",
    content: `<p>A groundbreaking review in Nutritional Neuropsychology synthesizes the rapidly growing evidence base for nutritional psychiatry, highlighting how dietary patterns directly influence mental health through the gut-brain axis.</p>
    <p>The paper examines hundreds of recent studies showing how specific nutritional factors affect neurochemistry, neuroinflammation, and even gene expression in ways that can significantly impact cognitive function and emotional well-being.</p>
    <p>"The evidence is now compelling enough that dietary interventions should be considered an important component of mental health treatment," argues lead author Dr. Sophia Martínez. "We're seeing response rates comparable to some pharmacological interventions, especially for conditions like depression and anxiety."</p>
    <p>The review particularly emphasizes the role of anti-inflammatory dietary patterns, omega-3 fatty acids, fermented foods, and the reduction of ultra-processed foods as having the strongest evidence base for mental health benefits.</p>
    <p>The authors call for nutritional approaches to be integrated into mainstream psychiatric and psychological practice, with diet considered alongside other therapeutic modalities rather than as an alternative treatment.</p>`,
    originalUrl: "https://example.com/nutritional-neuropsychology/gut-brain-connection",
  },
  {
    title: "Virtual Reality Exposure Therapy: Meta-Analysis Results",
    source: "Therapeutic Neuropsychology",
    publishedAt: new Date("2025-04-03T09:50:00Z"),
    summary: "Comprehensive review finds VR therapy highly effective for anxiety disorders, offering new treatment options.",
    typeTag: "Technology",
    content: `<p>A comprehensive meta-analysis published in Therapeutic Neuropsychology has evaluated the efficacy of Virtual Reality Exposure Therapy (VRET) across different anxiety disorders, finding strong evidence for its clinical effectiveness.</p>
    <p>The analysis, which included data from 87 controlled trials with over 4,200 participants, found that VRET produced results comparable or superior to traditional exposure therapy for specific phobias, social anxiety disorder, and PTSD.</p>
    <p>"What's particularly promising is the accessibility and scalability of these interventions," notes senior researcher Dr. Kevin Zhang. "VRET allows precise control of exposure parameters in a safe environment, and increasingly can be delivered via affordable consumer technology."</p>
    <p>The study also found that dropout rates were significantly lower for VRET compared to traditional exposure therapy, suggesting better tolerability and engagement.</p>
    <p>As VR technology continues to become more accessible, the researchers suggest that VRET could substantially increase access to evidence-based treatments for anxiety disorders, potentially reaching populations who have historically been underserved by traditional mental health services.</p>`,
    originalUrl: "https://example.com/therapeutic-neuropsychology/vr-exposure-therapy",
  },
  {
    title: "Bilingualism and Cognitive Reserve: New Evidence",
    source: "Cognitive Neuropsychology",
    publishedAt: new Date("2025-04-01T15:25:00Z"),
    summary: "Study finds that bilingualism strengthens specific neural networks, potentially delaying onset of dementia by up to five years.",
    typeTag: "Research",
    content: `<p>New research published in Cognitive Neuropsychology offers compelling evidence that bilingualism significantly enhances cognitive reserve, potentially delaying the onset of dementia symptoms by an average of 4-5 years.</p>
    <p>The study, which combined advanced neuroimaging with longitudinal cognitive assessments of over 1,500 older adults, found that bilingual individuals developed more robust neural networks in regions associated with executive function and attention switching.</p>
    <p>"What's fascinating is that these protective effects appear to be dose-dependent," explains neuroscientist Dr. Anna Kim. "People who used both languages regularly throughout their lives showed greater benefits than those with more passive language knowledge."</p>
    <p>Importantly, the study controlled for education level, socioeconomic status, and other potentially confounding factors, suggesting that the bilingual advantage represents a unique contribution to cognitive resilience.</p>
    <p>The researchers note that it's never too late to experience some benefits, with evidence suggesting that even learning a second language in later adulthood can contribute to cognitive reserve, though to a lesser degree than lifelong bilingualism.</p>`,
    originalUrl: "https://example.com/cognitive-neuropsychology/bilingualism-cognitive-reserve",
  },
  {
    title: "Predictive Processing Theory: Applications in Clinical Psychology",
    source: "Clinical Psychology Science",
    publishedAt: new Date("2025-03-30T12:40:00Z"),
    summary: "How the predictive processing framework is revolutionizing our understanding of perception, cognition, and mental disorders.",
    typeTag: "Theory",
    content: `<p>A significant theoretical paper published in Clinical Psychology Science explores how the predictive processing framework is transforming our understanding of perception, cognition, and psychological disorders.</p>
    <p>The article provides an accessible overview of how predictive processing—the theory that the brain constantly generates predictions about incoming sensory information—offers a unifying framework for understanding diverse psychological phenomena.</p>
    <p>"This approach is revolutionizing how we conceptualize conditions ranging from anxiety to psychosis," explains cognitive scientist Dr. Thomas Chen. "Many symptoms can be reframed as disruptions in the normal prediction-error balancing that our brains continuously perform."</p>
    <p>The paper outlines specific clinical applications, showing how treatments can be optimized by targeting different aspects of the prediction process. For example, certain anxiety interventions might focus on recalibrating overactive error signals, while treatments for other conditions might target the precision weighting of predictions.</p>
    <p>The authors argue that the predictive processing framework offers not just theoretical elegance but concrete pathways to more effective, personalized interventions across a range of psychological conditions.</p>`,
    originalUrl: "https://example.com/clinical-psychology-science/predictive-processing",
  }
];

// Function to fetch the top 10 neuropsychology resources
export async function fetchTopResourceTopics() {
  try {
    // Check if we already have items in the database
    const existingItems = await db.select().from(resourceTopics);
    
    if (existingItems.length === 0) {
      // If no items, insert the mock data
      console.log('No resource topics found, inserting mock data');
      const formattedData = mockNeuropsychologyResources.map(item => ({
        title: item.title,
        source: item.source,
        published_at: item.publishedAt,
        summary: item.summary,
        type_tag: item.typeTag,
        content: item.content,
        original_url: item.originalUrl,
        fetched_at: new Date()
      }));
      
      await db.insert(resourceTopics).values(formattedData);
    }
    
    // Return all items, ordered by published_at descending
    return await db.select().from(resourceTopics).orderBy(resourceTopics.published_at, 'desc').limit(10);
  } catch (error) {
    console.error('Error fetching resource topics:', error);
    throw error;
  }
}

// Function to get a single resource topic by ID
export async function getResourceTopicById(id: number) {
  try {
    const [item] = await db
      .select()
      .from(resourceTopics)
      .where(eq(resourceTopics.id, id));
    
    return item;
  } catch (error) {
    console.error(`Error fetching resource topic with ID ${id}:`, error);
    throw error;
  }
}

// Function to get resource topics filtered by type
export async function getResourceTopicsByType(typeTag: string) {
  try {
    return await db
      .select()
      .from(resourceTopics)
      .where(eq(resourceTopics.type_tag, typeTag))
      .orderBy(resourceTopics.published_at, 'desc')
      .limit(10);
  } catch (error) {
    console.error(`Error fetching resource topics with type ${typeTag}:`, error);
    throw error;
  }
}