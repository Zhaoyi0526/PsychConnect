import { useState, useRef, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Brain, Info, Clock, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, UserRound } from 'lucide-react';

// Helper functions for test scoring
function calculateCategoryScore(questionIds: number[], answers: Record<number, number>, options: ExtendedPsychTestOption[]): number {
  let total = 0;
  
  questionIds.forEach(qId => {
    if (answers[qId]) {
      // Find the option that was selected
      const selectedOption = options.find(o => o.id === answers[qId]);
      if (selectedOption) {
        // Get the value of the option (assuming values are 1-5)
        let optionValue = 1; // default value
        
        if (selectedOption.optionValue !== null && selectedOption.optionValue !== undefined) {
          optionValue = Number(selectedOption.optionValue);
        } else if (selectedOption.value !== undefined) {
          optionValue = Number(selectedOption.value);
        }
        
        total += optionValue;
      }
    }
  });
  
  return total;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
import LoadingSpinner from '@/components/LoadingSpinner';
import { apiRequest, getQueryFn } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { PsychTest, PsychTestQuestion, PsychTestOption } from '@shared/schema';

// Extended types to handle both schema fields and hardcoded test fields
interface ExtendedPsychTestQuestion extends Partial<PsychTestQuestion> {
  id: number;
  testId: number;
  text?: string;  // For hardcoded tests
  questionText?: string;  // From schema
  description?: string;
  type?: string;
  questionType?: string;
  position?: number;
  questionOrder?: number;
  required?: boolean;
}

interface ExtendedPsychTestOption extends Partial<PsychTestOption> {
  id: number;
  questionId: number;
  text?: string;  // For hardcoded tests
  optionText?: string;  // From schema
  value?: number;  // For hardcoded tests
  optionValue?: string | null;  // From schema
  position?: number;
  optionOrder?: number;
}

interface DetailedPsychTest extends PsychTest {
  questions: ExtendedPsychTestQuestion[];
  options: ExtendedPsychTestOption[];
}

export default function PsychTestDetail() {
  const { id } = useParams();
  const testId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Get current user via direct API call instead of useAuth hook
  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  useEffect(() => {
    // Direct API check for authentication
    fetch('/api/user')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(userData => {
        console.log("PsychTestDetail: Auth successful:", userData);
        setUser(userData);
      })
      .catch(err => {
        console.log("PsychTestDetail: Auth check failed:", err.message);
        setUser(null);
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
  }, []);
  
  // State for test taking
  const [currentStep, setCurrentStep] = useState<'info' | 'questions' | 'results'>('info');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState<Date | null>(null);
  
  // Query test details
  const { data: test, isLoading, error } = useQuery<DetailedPsychTest>({
    queryKey: [`/api/psychology-tests/${testId}`],
    enabled: !!testId && !isNaN(testId),
  });
  
  // Submit test result mutation
  const submitMutation = useMutation({
    mutationFn: async (results: any) => {
      const res = await apiRequest('POST', '/api/psychology-test-results', results);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/psychology-test-results'] });
      toast({
        title: t('Test Completed'),
        description: t('Your results have been saved successfully'),
        variant: 'default',
      });
      setLocation(`/psychology-test-results/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: t('Error'),
        description: error instanceof Error ? error.message : t('Failed to submit test results'),
        variant: 'destructive',
      });
    },
  });
  
  // Get current question
  const currentQuestion = test?.questions[currentQuestionIndex];
  const questionOptions = currentQuestion 
    ? test?.options.filter(o => o.questionId === currentQuestion.id) 
    : [];
  
  // Calculate progress
  const progress = test?.questions.length 
    ? Math.round(Object.keys(answers).length / test.questions.length * 100) 
    : 0;
  
  // Scroll to top when changing questions
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [currentQuestionIndex, currentStep]);
  
  // Start the test
  const handleStartTest = () => {
    setCurrentStep('questions');
    setStartTime(new Date());
  };
  
  // Select an answer
  const handleSelectAnswer = (questionId: number, optionId: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };
  
  // Navigate questions
  const handleNextQuestion = () => {
    if (currentQuestionIndex < (test?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (Object.keys(answers).length === test?.questions.length) {
      handleFinishTest();
    }
  };
  
  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };
  
  // Finish the test
  const handleFinishTest = () => {
    if (!test || !startTime) return;
    
    // Check if user is authenticated
    if (!user) {
      toast({
        title: t('Authentication Required'),
        description: t('Please log in to save your test results.'),
        variant: 'destructive',
      });
      
      // Redirect to login page
      setLocation('/auth?redirect=' + encodeURIComponent(`/psychology-tests/${testId}`));
      return;
    }
    
    const endTime = new Date();
    const duration = Math.round((endTime.getTime() - startTime.getTime()) / 1000); // in seconds
    
    // Calculate scores based on test type
    const totalQuestions = test.questions.length;
    const answeredQuestions = Object.keys(answers).length;
    
    // For debugging purposes
    console.log('Answers object:', answers);
    
    // Calculate more meaningful scores based on the test type
    let scaleScores = {};
    let interpretationSummary = "";
    
    // Process test results based on test type
    if (test.title.includes("Stress Management")) {
      // Stress Management Assessment scores
      const awarenessTotalScore = calculateCategoryScore([21, 22], answers, test.options);
      const copingTotalScore = calculateCategoryScore([23, 24, 25], answers, test.options);
      const resilienceTotalScore = calculateCategoryScore([26, 27, 28], answers, test.options);
      const relaxationTotalScore = calculateCategoryScore([29, 30], answers, test.options);
      const supportTotalScore = calculateCategoryScore([31, 32], answers, test.options);
      
      // Calculate percentage scores (0-100)
      const awarenessScore = Math.round((awarenessTotalScore / 10) * 100);
      const copingScore = Math.round((copingTotalScore / 15) * 100);
      const resilienceScore = Math.round((resilienceTotalScore / 15) * 100);
      const relaxationScore = Math.round((relaxationTotalScore / 10) * 100);
      const supportScore = Math.round((supportTotalScore / 10) * 100);
      
      // Overall stress management score
      const overallScore = Math.round(
        (awarenessScore + copingScore + resilienceScore + relaxationScore + supportScore) / 5
      );
      
      scaleScores = {
        overall: overallScore,
        awareness: awarenessScore,
        coping: copingScore,
        resilience: resilienceScore,
        relaxation: relaxationScore,
        support: supportScore
      };
      
      // Generate interpretation with psychological insights and personalized advice
      let insights = "";
      let advice = "";
      
      // Add specific insights based on subscale scores
      if (awarenessScore >= 70) {
        insights += "You have excellent self-awareness of your stress triggers and responses. This psychological attunement allows you to recognize early signs of stress before they escalate. ";
      } else if (awarenessScore < 40) {
        insights += "You may benefit from developing greater awareness of your stress signals. Many people with lower stress awareness don't recognize physiological warning signs until stress has significantly accumulated. ";
        advice += "• Practice regular body scanning throughout the day to identify tension or discomfort\n• Keep a stress journal to track patterns in your stress responses\n• Ask trusted friends to help identify when you appear stressed\n";
      }
      
      if (copingScore >= 70) {
        insights += "You utilize effective problem-solving strategies and maintain a flexible approach to challenges. This cognitive flexibility is a key psychological strength. ";
      } else if (copingScore < 40) {
        insights += "Your coping mechanisms may benefit from expansion and diversification. Psychological research indicates that having multiple coping strategies significantly improves resilience. ";
        advice += "• Develop a toolkit of 5-7 different coping strategies for different situations\n• Learn to distinguish between emotion-focused and problem-focused coping\n• Practice cognitive reframing to view challenges from multiple perspectives\n";
      }
      
      if (resilienceScore >= 70) {
        insights += "You demonstrate strong psychological resilience and adaptability, allowing you to bounce back effectively from setbacks. This trait is associated with long-term psychological well-being. ";
      } else if (resilienceScore < 40) {
        insights += "Building resilience could significantly enhance your stress management. Psychological studies show resilience is a learnable skill rather than a fixed trait. ";
        advice += "• Focus on developing a growth mindset to approach challenges as opportunities\n• Practice self-compassion when facing setbacks\n• Build your identity around core values rather than external accomplishments\n";
      }
      
      if (relaxationScore >= 70) {
        insights += "You effectively implement relaxation techniques, which research shows provides physiological benefits through parasympathetic nervous system activation. ";
      } else if (relaxationScore < 40) {
        insights += "Your relaxation practices could be enhanced. Regular relaxation activates the parasympathetic nervous system, countering stress hormones and improving psychological balance. ";
        advice += "• Incorporate brief mindfulness practices throughout your day\n• Experiment with different relaxation techniques to find what works best for you\n• Schedule regular relaxation time as non-negotiable self-care\n";
      }
      
      if (supportScore >= 70) {
        insights += "You maintain strong social connections and effectively seek support, which psychological research consistently links to better mental health outcomes and longevity. ";
      } else if (supportScore < 40) {
        insights += "Strengthening your social support network could significantly improve your stress resilience. Social connection is one of the strongest predictors of psychological well-being. ";
        advice += "• Identify 2-3 people you trust and practice being more vulnerable about your needs\n• Join groups focused on common interests to develop new connections\n• Set boundaries with relationships that increase rather than decrease stress\n";
      }
      
      // Add personalized conclusion and overall advice based on overall score
      if (overallScore >= 80) {
        interpretationSummary = `## Overall Assessment\nYour stress management skills are excellent (${overallScore}/100). Psychologically, this suggests you possess an integrated and adaptive approach to handling life's challenges.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Strengths\nYou likely approach challenges with a combination of pragmatism and emotional intelligence. Your ability to manage stress effectively means you can maintain peak cognitive performance even during difficult situations, making better decisions and preserving emotional bandwidth for meaningful activities.\n\n## Recommendations\nContinue your current practices while exploring how you might mentor others who struggle with stress management. Consider deepening your practice through advanced mindfulness techniques or engaging with challenging situations that further build your resilience.`;
      } else if (overallScore >= 60) {
        interpretationSummary = `## Overall Assessment\nYour stress management skills are good (${overallScore}/100). Psychologically, this indicates you have developed effective strategies in most areas but have opportunities for further growth.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou likely handle most everyday stressors effectively but might find your systems breaking down during periods of intense or prolonged stress. This pattern is common and suggests room for developing deeper psychological resources for challenging times.\n\n## Recommendations\n${advice}\nFocus on strengthening your lower-scoring areas while maintaining your existing strengths. Regular practice of stress management techniques will eventually internalize them as automatic responses.`;
      } else if (overallScore >= 40) {
        interpretationSummary = `## Overall Assessment\nYour stress management skills are moderate (${overallScore}/100). Psychologically, this suggests you have some effective strategies but experience inconsistent results.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou likely find certain types of stressors manageable while others quickly overwhelm your coping mechanisms. This selectivity in stress management is common and often relates to early experiences with certain types of challenges.\n\n## Recommendations\n${advice}\nConsider working with a therapist or coach to develop a comprehensive stress management plan tailored to your specific psychological profile and life circumstances.`;
      } else {
        interpretationSummary = `## Overall Assessment\nYou may be struggling with stress management (${overallScore}/100). Psychologically, this suggests an opportunity for significant growth in developing more effective coping mechanisms.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou likely experience stress as overwhelming and may feel that your reactions are outside your control. This experience is common and often relates to both biological sensitivity to stress and learned stress responses that can be modified with appropriate support.\n\n## Recommendations\n${advice}\nConsider consulting with a mental health professional who can provide personalized guidance. Many effective therapeutic approaches exist for developing better stress management skills, including cognitive-behavioral therapy, mindfulness-based stress reduction, and acceptance and commitment therapy.`;
      }
    } 
    else if (test.title.includes("Emotional Intelligence")) {
      // Emotional Intelligence Assessment scores
      const selfAwarenessTotalScore = calculateCategoryScore([33, 34, 35], answers, test.options);
      const selfRegulationTotalScore = calculateCategoryScore([36, 37, 38], answers, test.options);
      const motivationTotalScore = calculateCategoryScore([39, 40, 41], answers, test.options);
      const empathyTotalScore = calculateCategoryScore([42, 43, 44], answers, test.options);
      const socialSkillsTotalScore = calculateCategoryScore([45, 46, 47], answers, test.options);
      
      // Calculate percentage scores (0-100)
      const selfAwarenessScore = Math.round((selfAwarenessTotalScore / 15) * 100);
      const selfRegulationScore = Math.round((selfRegulationTotalScore / 15) * 100);
      const motivationScore = Math.round((motivationTotalScore / 15) * 100);
      const empathyScore = Math.round((empathyTotalScore / 15) * 100);
      const socialSkillsScore = Math.round((socialSkillsTotalScore / 15) * 100);
      
      // Overall EQ score
      const overallScore = Math.round(
        (selfAwarenessScore + selfRegulationScore + motivationScore + empathyScore + socialSkillsScore) / 5
      );
      
      scaleScores = {
        overall: overallScore,
        selfAwareness: selfAwarenessScore,
        selfRegulation: selfRegulationScore,
        motivation: motivationScore,
        empathy: empathyScore,
        socialSkills: socialSkillsScore
      };
      
      // Generate interpretation with psychological insights and personalized advice
      let insights = "";
      let advice = "";
      
      // Add specific insights based on subscale scores
      if (selfAwarenessScore >= 70) {
        insights += "You have excellent emotional self-awareness, allowing you to accurately identify and understand your emotional responses. This psychological attunement is a foundational aspect of emotional intelligence. ";
      } else if (selfAwarenessScore < 40) {
        insights += "Developing greater emotional self-awareness could enhance your overall emotional intelligence. Psychological research shows that recognizing subtle emotions is a skill that can be systematically cultivated. ";
        advice += "• Practice daily emotion labeling exercises to expand your emotional vocabulary\n• Set regular check-in times to assess your current emotional state\n• Ask for feedback from trusted others about your emotional expressions\n";
      }
      
      if (selfRegulationScore >= 70) {
        insights += "You demonstrate strong emotional regulation, allowing you to manage difficult emotions effectively. This psychological skill is linked to better stress management and mental health outcomes. ";
      } else if (selfRegulationScore < 40) {
        insights += "Strengthening your emotional regulation strategies could significantly enhance your wellbeing. Psychological studies show that emotion regulation is a trainable skill with wide-ranging benefits. ";
        advice += "• Learn and practice the skill of cognitive reappraisal (reframing situations)\n• Develop a toolkit of healthy coping strategies for different emotional states\n• Practice mindful observation of emotions without immediate reaction\n";
      }
      
      if (motivationScore >= 70) {
        insights += "You display high intrinsic motivation, which psychological research links to greater persistence, creativity, and satisfaction. This internal drive helps you maintain focus despite obstacles. ";
      } else if (motivationScore < 40) {
        insights += "Developing stronger intrinsic motivation could enhance your goal achievement. Psychological research indicates that connecting activities to personal values significantly improves sustained motivation. ";
        advice += "• Align your goals with your core personal values\n• Break large tasks into smaller, more immediately rewarding steps\n• Create systems for regular progress tracking and celebration\n";
      }
      
      if (empathyScore >= 70) {
        insights += "You show strong empathic understanding of others' emotions and perspectives. This psychological capacity for perspective-taking is associated with stronger relationships and leadership effectiveness. ";
      } else if (empathyScore < 40) {
        insights += "Developing greater empathy could enhance your interpersonal effectiveness. Psychological research shows that empathic skills can be systematically developed through deliberate practice. ";
        advice += "• Practice active listening without preparing your response\n• Regularly ask about others' perspectives and experiences\n• Read fiction, which has been shown to increase empathy\n";
      }
      
      if (socialSkillsScore >= 70) {
        insights += "You possess advanced social skills that allow you to navigate relationships effectively. This psychological competence helps you build connections, resolve conflicts, and influence others positively. ";
      } else if (socialSkillsScore < 40) {
        insights += "Enhancing your social skills could improve your relationship quality and professional effectiveness. Psychological research confirms that social competence can be developed at any age through practice. ";
        advice += "• Learn and practice assertive communication techniques\n• Develop your conflict resolution strategies\n• Seek opportunities for structured social interactions in areas of interest\n";
      }
      
      // Add personalized conclusion and overall advice based on overall score
      if (overallScore >= 80) {
        interpretationSummary = `## Overall Assessment\nYour emotional intelligence is very high (${overallScore}/100). Psychologically, this suggests you have exceptional awareness and management of both your own emotions and your interactions with others.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Strengths\nYou likely navigate complex social situations with ease and maintain healthy relationships. Your high EQ suggests you make emotionally-informed decisions, effectively manage stress, and create positive emotional environments for yourself and others. These abilities correlate strongly with leadership effectiveness, relationship satisfaction, and overall wellbeing.\n\n## Recommendations\nConsider mentoring others in emotional intelligence skills or exploring advanced applications such as emotional intelligence in leadership or conflict resolution. Your emotional competence is a valuable asset that can be leveraged across personal and professional domains.`;
      } else if (overallScore >= 60) {
        interpretationSummary = `## Overall Assessment\nYour emotional intelligence is good (${overallScore}/100). Psychologically, this indicates well-developed emotional skills with some specific areas for potential growth.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou likely navigate most emotional situations effectively but may encounter challenges in specific contexts or with particular emotional patterns. Your profile suggests good general awareness with opportunity for developing more nuanced emotional responses in certain areas.\n\n## Recommendations\n${advice}\nFocus on developing your lower-scoring dimensions while leveraging your emotional strengths. Regular reflection on emotional experiences will help you refine your emotional intelligence over time.`;
      } else if (overallScore >= 40) {
        interpretationSummary = `## Overall Assessment\nYour emotional intelligence is moderate (${overallScore}/100). Psychologically, this suggests you have some effective emotional skills but would benefit from more systematic development.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou may experience inconsistency in your emotional responses, handling some situations well while struggling with others. This pattern often indicates untapped potential for developing more effective emotional strategies.\n\n## Recommendations\n${advice}\nConsider reading books on emotional intelligence or taking structured courses to develop these skills. Consistent practice will gradually internalize these abilities into your natural behavioral repertoire.`;
      } else {
        interpretationSummary = `## Overall Assessment\nYou have significant opportunities to develop your emotional intelligence (${overallScore}/100). From a psychological perspective, this suggests your emotional patterns may benefit from more conscious awareness and deliberate management.\n\n## Key Psychological Insights\n${insights}\n\n## Personal Tendencies\nYou may sometimes feel overwhelmed by emotions or find interpersonal situations challenging to navigate. This experience is common and often stems from not having been taught explicit emotional skills during formative years.\n\n## Recommendations\n${advice}\nConsider working with a therapist, coach, or counselor who specializes in emotional intelligence development. Structured approaches like Dialectical Behavior Therapy (DBT) offer specific skills training that can significantly enhance emotional awareness and regulation.`;
      }
    }
    else if (test.title.includes("Big Five")) {
      // Big Five Personality Assessment scores
      const opennessScore = calculateCategoryScore([1, 2, 3, 4], answers, test.options);
      const conscientiousnessScore = calculateCategoryScore([5, 6, 7, 8], answers, test.options);
      const extraversionScore = calculateCategoryScore([9, 10, 11, 12], answers, test.options);
      const agreeablenessScore = calculateCategoryScore([13, 14, 15, 16], answers, test.options);
      const neuroticismScore = calculateCategoryScore([17, 18, 19, 20], answers, test.options);
      
      // Convert to percentages (0-100)
      const openness = Math.round((opennessScore / 20) * 100);
      const conscientiousness = Math.round((conscientiousnessScore / 20) * 100);
      const extraversion = Math.round((extraversionScore / 20) * 100);
      const agreeableness = Math.round((agreeablenessScore / 20) * 100);
      const neuroticism = Math.round((neuroticismScore / 20) * 100);
      
      scaleScores = {
        openness,
        conscientiousness,
        extraversion,
        agreeableness,
        neuroticism
      };
      
      // Generate interpretation based on dominant traits
      const traits = [
        { name: "openness", score: openness },
        { name: "conscientiousness", score: conscientiousness },
        { name: "extraversion", score: extraversion },
        { name: "agreeableness", score: agreeableness },
        { name: "neuroticism", score: neuroticism }
      ];
      
      // Sort by score to find dominant traits
      traits.sort((a, b) => b.score - a.score);
      const highTraits = traits.filter(t => t.score >= 70);
      const lowTraits = traits.filter(t => t.score <= 30);
      
      let traitDescription = "";
      
      if (highTraits.length > 0) {
        traitDescription += "Your results show high scores in: " + 
          highTraits.map(t => capitalizeFirst(t.name)).join(", ") + ". ";
      }
      
      if (lowTraits.length > 0) {
        traitDescription += "You scored lower in: " + 
          lowTraits.map(t => capitalizeFirst(t.name)).join(", ") + ". ";
      }
      
      // Detailed interpretation of each trait
      let traitInsights = "";
      let careerSuggestions = "";
      let relationshipInsights = "";
      
      // Openness insights
      if (openness >= 70) {
        traitInsights += "**High Openness**: You have a rich imagination, appreciate art and beauty, and are intellectually curious. You're likely creative and enjoy exploring new ideas and experiences. Psychological research connects high openness to cognitive flexibility and divergent thinking.\n\n";
        careerSuggestions += "• Creative fields (arts, writing, design)\n• Research and innovation\n• Entrepreneurship\n";
        relationshipInsights += "In relationships, your intellectual curiosity and willingness to explore new experiences can create exciting dynamics, though you may become restless with excessive routine.\n\n";
      } else if (openness <= 30) {
        traitInsights += "**Low Openness**: You tend to be practical, conventional, and prefer familiar routines to new experiences. You likely appreciate tradition and concrete thinking over abstract concepts. Psychological research suggests lower openness correlates with preferences for structure and predictability.\n\n";
        careerSuggestions += "• Operations and logistics\n• Finance and accounting\n• Technical implementation roles\n";
        relationshipInsights += "In relationships, your practical orientation and consistency provide reliability and stability, though you may resist changes that partners suggest.\n\n";
      }
      
      // Conscientiousness insights
      if (conscientiousness >= 70) {
        traitInsights += "**High Conscientiousness**: You are organized, disciplined, and achievement-oriented. You set high standards for yourself and follow through on commitments. Psychological research links high conscientiousness to career success and health-promoting behaviors.\n\n";
        careerSuggestions += "• Management and administration\n• Project management\n• Healthcare professions\n";
        relationshipInsights += "In relationships, your reliability and organizational skills create stability, though you may sometimes come across as inflexible or overly focused on tasks.\n\n";
      } else if (conscientiousness <= 30) {
        traitInsights += "**Low Conscientiousness**: You tend to be spontaneous, flexible, and resistant to rigid schedules. You may prioritize enjoyment in the moment over long-term planning. Psychological research suggests lower conscientiousness is associated with greater creativity but more challenge with routine tasks.\n\n";
        careerSuggestions += "• Creative arts\n• Flexible, independent roles\n• Crisis response positions\n";
        relationshipInsights += "In relationships, your spontaneity can bring enjoyment and surprise, though partners may sometimes wish for more reliability with shared responsibilities.\n\n";
      }
      
      // Extraversion insights
      if (extraversion >= 70) {
        traitInsights += "**High Extraversion**: You gain energy from social interactions and likely have a wide circle of friends. You're typically assertive, enthusiastic, and enjoy being the center of attention. Psychological research connects high extraversion to positive emotions and reward sensitivity.\n\n";
        careerSuggestions += "• Sales and marketing\n• Leadership positions\n• Public relations\n";
        relationshipInsights += "In relationships, you bring energy and social connections, though you may sometimes overwhelm more introverted partners with your desire for activity and engagement.\n\n";
      } else if (extraversion <= 30) {
        traitInsights += "**Low Extraversion (Introversion)**: You recharge through solitude and prefer deep one-on-one conversations to large group interactions. You're likely thoughtful and reflective before speaking. Psychological research suggests introverts often have rich inner experiences and process information deeply.\n\n";
        careerSuggestions += "• Research positions\n• Technical specialties\n• Independent consulting\n";
        relationshipInsights += "In relationships, you offer depth of thought and meaningful connections, though you may need to clearly communicate your needs for alone time to partners.\n\n";
      }
      
      // Agreeableness insights
      if (agreeableness >= 70) {
        traitInsights += "**High Agreeableness**: You are compassionate, cooperative, and prioritize social harmony. You genuinely care about others' wellbeing and try to avoid conflict. Psychological research links high agreeableness to stronger relationships and prosocial behaviors.\n\n";
        careerSuggestions += "• Counseling and therapy\n• Human resources\n• Teaching and education\n";
        relationshipInsights += "In relationships, your empathy and desire for harmony create emotional safety, though you may sometimes neglect your own needs to maintain peace.\n\n";
      } else if (agreeableness <= 30) {
        traitInsights += "**Low Agreeableness**: You tend to be straightforward, competitive, and skeptical of others' motives. You prioritize truth over tact and may enjoy debate and negotiation. Psychological research suggests lower agreeableness can be advantageous in certain leadership and competitive contexts.\n\n";
        careerSuggestions += "• Entrepreneurship\n• Legal professions\n• Financial analysis\n";
        relationshipInsights += "In relationships, your honesty and directness prevent misunderstandings, though partners may sometimes wish for more diplomatic communication.\n\n";
      }
      
      // Neuroticism insights
      if (neuroticism >= 70) {
        traitInsights += "**High Neuroticism**: You experience emotions deeply and are likely quite sensitive to stress and negative feedback. You may notice potential problems before others do. Psychological research connects higher neuroticism with artistic creativity and empathic awareness.\n\n";
        careerSuggestions += "• Creative arts\n• Fields requiring attention to detail\n• Prevention-focused roles\n";
        relationshipInsights += "In relationships, your emotional depth allows for authentic expression, though you may need to develop strategies to manage anxiety during conflicts.\n\n";
      } else if (neuroticism <= 30) {
        traitInsights += "**Low Neuroticism**: You tend to be emotionally stable, calm under pressure, and resilient in the face of setbacks. You likely recover quickly from negative experiences. Psychological research suggests lower neuroticism correlates with stress resistance and leadership effectiveness.\n\n";
        careerSuggestions += "• Crisis management\n• Leadership positions\n• High-stress environments\n";
        relationshipInsights += "In relationships, your emotional stability provides a steady foundation, though you may sometimes need to recognize when partners need emotional support even when you wouldn't.\n\n";
      }
      
      // Life domains where personality impacts
      interpretationSummary = `## Your Unique Personality Profile

${traitDescription}

## Detailed Trait Analysis
${traitInsights}

## Career Compatibility
Your personality traits suggest potential compatibility with these career paths:
${careerSuggestions}

## Relationship Dynamics
${relationshipInsights}

## Development Opportunities
Remember that personality traits exist on a spectrum and can be adjusted through conscious effort. While traits have biological foundations, you can strategically develop behaviors that balance your natural tendencies. For example, highly agreeable people can practice assertiveness in specific contexts, and those high in neuroticism can develop emotional regulation strategies.

Understanding your personality can help you make more informed decisions about work environments, relationship patterns, and personal growth opportunities that align with your natural tendencies while strategically developing complementary skills.`;
    }
    else {
      // Default simple completion score for other tests
      scaleScores = { completion: Math.round((answeredQuestions / totalQuestions) * 100) };
      interpretationSummary = "Test completed. Your results have been processed successfully.";
    }
    
    // Building the submission object with proper string conversion
    const payload = {
      testId: test.id,
      startedAt: startTime.toISOString(),
      completedAt: endTime.toISOString(),
      duration,
      // Convert to strings - this seems to be what the backend validation expects
      rawResponses: JSON.stringify(answers), 
      scaleScores: JSON.stringify(scaleScores),
      interpretationSummary: interpretationSummary
    };
    
    console.log('Submitting payload:', payload);
    submitMutation.mutate(payload);
    
    setCurrentStep('results');
  };
  
  if (isLoading) return <LoadingSpinner />;
  if (error || !test) return <div>{t('Test not found')}</div>;
  
  // Render based on current step
  const renderStep = () => {
    switch (currentStep) {
      case 'info':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="mb-6">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="mb-2">
                    <Brain className="h-4 w-4 mr-1" />
                    {test.category}
                  </Badge>
                  <Badge variant="outline">
                    <Clock className="h-4 w-4 mr-1" />
                    {test.timeToComplete} {t('min')}
                  </Badge>
                </div>
                <CardTitle className="text-2xl">{test.title}</CardTitle>
                <CardDescription className="text-lg">
                  {test.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">{t('About this test')}</h3>
                  <p className="text-muted-foreground mb-4">
                    {test.instructions || t('This test will help you understand aspects of your psychological profile. Answer honestly for the most accurate results.')}
                  </p>
                  
                  <Alert className="mb-4" variant="info">
                    <Info className="h-4 w-4" />
                    <AlertTitle>{t('Important Information')}</AlertTitle>
                    <AlertDescription>
                      {t('This test contains')} {test.questions.length} {t('questions and takes approximately')} {test.timeToComplete} {t('minutes to complete. Your results are private and will only be visible to you.')}
                    </AlertDescription>
                  </Alert>
                  
                  <div className="flex items-center my-4 bg-yellow-50 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200 p-3 rounded-md border border-yellow-200 dark:border-yellow-800">
                    <AlertCircle className="h-4 w-4 mr-2 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                    <p className="text-sm font-medium">
                      {t('Note: These tests are for informational purposes only and do not constitute professional advice, diagnosis, or treatment.')}
                    </p>
                  </div>
                </div>
                
                {test.tags && test.tags.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold mb-2">{t('Tags')}</h3>
                    <div className="flex flex-wrap gap-1">
                      {test.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {!user && (
                  <Alert className="mt-4" variant="warning">
                    <UserRound className="h-4 w-4" />
                    <AlertTitle>{t('Authentication Notice')}</AlertTitle>
                    <AlertDescription>
                      {t('You can take this test without logging in, but you\'ll need to sign in to save your results at the end.')}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button onClick={handleStartTest}>
                  {t('Start Test')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        );
        
      case 'questions':
        return (
          <motion.div
            key={`question-${currentQuestionIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm text-muted-foreground">
                  {t('Question')} {currentQuestionIndex + 1} {t('of')} {test.questions.length}
                </div>
                <Badge variant="outline">{progress}% {t('completed')}</Badge>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">{currentQuestion?.questionText || currentQuestion?.text}</CardTitle>
                {currentQuestion?.description && (
                  <CardDescription>{currentQuestion.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  value={answers[currentQuestion?.id || 0]?.toString() || ""}
                  onValueChange={(value) => handleSelectAnswer(currentQuestion?.id || 0, parseInt(value))}
                  className="space-y-3"
                >
                  {questionOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.id.toString()} id={`option-${option.id}`} />
                      <Label htmlFor={`option-${option.id}`} className="flex-grow cursor-pointer py-2">
                        {option.optionText || option.text}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={handlePrevQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('Previous')}
                </Button>
                <Button
                  onClick={handleNextQuestion}
                  disabled={!answers[currentQuestion?.id || 0]}
                >
                  {currentQuestionIndex < test.questions.length - 1 ? t('Next') : t('Finish')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            <div className="mt-4 flex justify-between">
              <Button 
                variant="ghost" 
                onClick={() => setCurrentStep('info')}
                size="sm"
              >
                {t('Back to Information')}
              </Button>
              {Object.keys(answers).length === test.questions.length && (
                <Button 
                  onClick={handleFinishTest}
                  size="sm"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {t('Submit Answers')}
                </Button>
              )}
            </div>
          </motion.div>
        );
        
      case 'results':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{t('Processing Results')}</CardTitle>
                <CardDescription>
                  {t('Your test has been submitted successfully.')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-center mt-4">
                  {submitMutation.isPending 
                    ? t('Processing your answers...') 
                    : t('Redirecting to your results page...')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        );
    }
  };
  
  return (
    <div className="container mx-auto p-4">
      <Button 
        variant="ghost" 
        onClick={() => setLocation('/psychology-tests')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('Back to Tests')}
      </Button>
      
      <div ref={contentRef} className="max-w-3xl mx-auto">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
}