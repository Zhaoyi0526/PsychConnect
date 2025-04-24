import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BrainCog, ChevronLeft, Image as ImageIcon, Activity, BookOpen } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

type JournalAnalysisProps = {};

type AnalysisMode = 'auto' | 'quick' | 'deep';

const JournalAnalysis = ({}: JournalAnalysisProps) => {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("insights");
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("auto");
  const [selectedImageStyle, setSelectedImageStyle] = useState<string>("abstract watercolor");

  // Fetch journal details
  const { data: journal, isLoading: journalLoading } = useQuery({
    queryKey: ['/api/journals', parseInt(id || '0')],
    queryFn: async () => {
      const res = await fetch(`/api/journals/${id}`);
      if (!res.ok) throw new Error("Failed to fetch journal");
      return res.json();
    },
    enabled: !!id
  });

  // Fetch analyses for this journal
  const { 
    data: analysesData, 
    isLoading: analysesLoading,
    refetch: refetchAnalyses
  } = useQuery({
    queryKey: ['/api/journals', parseInt(id || '0'), 'analyses'],
    queryFn: async () => {
      const res = await fetch(`/api/journals/${id}/analyses`);
      if (!res.ok) throw new Error("Failed to fetch analyses");
      const data = await res.json();
      console.log("Raw analyses data from server:", data);
      return data;
    },
    enabled: !!id
  });

  // Fetch images for this journal
  const { 
    data: imagesData, 
    isLoading: imagesLoading,
    refetch: refetchImages
  } = useQuery({
    queryKey: ['/api/journals', parseInt(id || '0'), 'images'],
    queryFn: async () => {
      const res = await fetch(`/api/journals/${id}/images`);
      if (!res.ok) throw new Error("Failed to fetch images");
      return res.json();
    },
    enabled: !!id
  });

  // Mutation to analyze journal
  const analyzeJournalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/journals/${id}/analyze`, { mode: analysisMode });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to analyze journal");
      }
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Analysis complete",
        description: "Journal has been successfully analyzed.",
      });
      
      // Force refetch analyses to update the UI with the latest analysis
      refetchAnalyses();
      
      // Ensure we switch to insights tab to see the result
      setActiveTab("insights");
      
      console.log("Analysis completed successfully:", data);
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation to generate image
  const generateImageMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/journals/${id}/generate-image`, { style: selectedImageStyle });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to generate image");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Image generated",
        description: "Journal visualization has been created.",
      });
      refetchImages();
    },
    onError: (error: Error) => {
      toast({
        title: "Image generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get the latest analysis result
  const latestAnalysis = analysesData?.analyses?.length > 0 
    ? analysesData.analyses[analysesData.analyses.length - 1] 
    : null;

  // Get the result as parsed JSON with safe parsing
  let analysisResult = null;
  try {
    if (latestAnalysis?.data) {
      if (typeof latestAnalysis.data === 'string') {
        analysisResult = JSON.parse(latestAnalysis.data);
      } else {
        analysisResult = latestAnalysis.data;
      }
      console.log("Successfully parsed analysis data:", analysisResult);
    } else if (latestAnalysis?.analysisData) {
      // For backward compatibility with analysisData field
      if (typeof latestAnalysis.analysisData === 'string') {
        analysisResult = JSON.parse(latestAnalysis.analysisData);
      } else {
        analysisResult = latestAnalysis.analysisData;
      }
      console.log("Using analysisData field:", analysisResult);
    } else if (latestAnalysis?.result) {
      // For backward compatibility with result field
      if (typeof latestAnalysis.result === 'string') {
        analysisResult = JSON.parse(latestAnalysis.result);
      } else {
        analysisResult = latestAnalysis.result;
      }
      console.log("Using result field for analysis data:", analysisResult);
    }
  } catch (error) {
    console.error("Failed to parse analysis result:", error);
  }

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <Button 
        variant="ghost" 
        className="mb-6" 
        onClick={() => setLocation(`/journals/${id}`)}
      >
        <ChevronLeft className="mr-2 h-4 w-4" /> Back to journal
      </Button>

      <div className="flex flex-col md:flex-row gap-6 mb-6">
        <div className="w-full md:w-2/3">
          {journalLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold mb-2">{journal?.title}</h1>
              <p className="text-muted-foreground mb-4">
                {new Date(journal?.createdAt).toLocaleDateString()}
              </p>
              <div className="bg-muted p-4 rounded-md max-h-[200px] overflow-y-auto mb-6">
                <div 
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: journal?.content || '' }}
                />
              </div>
            </>
          )}
        </div>

        <Card className="w-full md:w-1/3 p-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <BrainCog className="mr-2 h-5 w-5 text-primary" /> Analysis Tools
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Analysis Depth</label>
              <Select value={analysisMode} onValueChange={(value) => setAnalysisMode(value as AnalysisMode)}>
                <SelectTrigger className="w-full border-2 border-primary/50 shadow-sm">
                  <SelectValue placeholder="Select analysis mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto (Based on content)</SelectItem>
                  <SelectItem value="quick">Quick (Mood analysis only)</SelectItem>
                  <SelectItem value="deep">Deep (Cognitive patterns)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              onClick={() => analyzeJournalMutation.mutate()} 
              disabled={analyzeJournalMutation.isPending}
              className="w-full bg-primary shadow-md hover:shadow-lg hover:bg-primary/90"
            >
              {analyzeJournalMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Analyze Journal
            </Button>

            <Separator />

            <div>
              <label className="text-sm font-medium mb-1 block">Image Style</label>
              <Select value={selectedImageStyle} onValueChange={setSelectedImageStyle}>
                <SelectTrigger className="w-full border-2 border-primary/50 shadow-sm">
                  <SelectValue placeholder="Select image style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="abstract watercolor">Abstract Watercolor</SelectItem>
                  <SelectItem value="digital art">Digital Art</SelectItem>
                  <SelectItem value="impressionist painting">Impressionist</SelectItem>
                  <SelectItem value="ethereal dreamscape">Ethereal Dreamscape</SelectItem>
                  <SelectItem value="minimalist geometric">Minimalist Geometric</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              onClick={() => generateImageMutation.mutate()} 
              disabled={generateImageMutation.isPending}
              variant="outline"
              className="w-full border-2 border-primary/50 shadow-sm hover:border-primary"
            >
              {generateImageMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Visualization
            </Button>
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 border-2 border-primary/50 p-0 rounded-lg overflow-hidden">
          <TabsTrigger value="insights" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            <BrainCog className="mr-2 h-4 w-4" /> Insights
          </TabsTrigger>
          <TabsTrigger value="visualizations" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            <ImageIcon className="mr-2 h-4 w-4" /> Visualizations
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            <Activity className="mr-2 h-4 w-4" /> Analysis History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="mt-4">
          {(analysesLoading || analyzeJournalMutation.isPending) ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-muted-foreground">Analyzing journal content...</p>
            </div>
          ) : !latestAnalysis ? (
            <div className="flex flex-col items-center justify-center h-64 p-6 bg-muted rounded-lg">
              <BrainCog className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">No analysis available</h3>
              <p className="text-muted-foreground text-center mb-4">
                Generate insights about this journal entry by running an analysis.
              </p>
              <Button 
                onClick={() => analyzeJournalMutation.mutate()}
                className="bg-primary shadow-md hover:shadow-lg hover:bg-primary/90"
              >
                Analyze Journal
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary section */}
              {analysisResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4 col-span-1 md:col-span-2">
                    <h3 className="text-lg font-semibold mb-2">Mood Analysis</h3>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Mood Score</span>
                        <span className="text-sm font-medium">
                          {analysisResult?.moodScore || 0}/100
                        </span>
                      </div>
                      <Progress 
                        value={analysisResult?.moodScore || 0} 
                        className={`h-2 ${
                          (analysisResult?.moodScore || 0) < 30 ? '[--primary:theme(colors.red.500)]' :
                          (analysisResult?.moodScore || 0) < 50 ? '[--primary:theme(colors.orange.500)]' :
                          (analysisResult?.moodScore || 0) < 70 ? '[--primary:theme(colors.yellow.500)]' :
                          '[--primary:theme(colors.green.500)]'
                        }`}
                      />
                    </div>
                    
                    <div className="mb-2">
                      <span className="text-sm font-medium block mb-1">Primary Emotion</span>
                      <Badge variant="outline" className="capitalize">
                        {analysisResult?.primaryEmotion || 'Unknown'}
                      </Badge>
                    </div>
                    
                    {analysisResult?.summary && (
                      <div className="mt-4">
                        <span className="text-sm font-medium block mb-1">Summary</span>
                        <p className="text-sm text-muted-foreground">
                          {analysisResult.summary}
                        </p>
                      </div>
                    )}
                  </Card>
                  
                  <Card className="p-4">
                    <h3 className="text-lg font-semibold mb-2">Emotion Breakdown</h3>
                    {analysisResult?.emotionBreakdown && (
                      <div className="space-y-2">
                        {Object.entries(analysisResult.emotionBreakdown).map(([emotion, percentage]) => (
                          <div key={emotion}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm capitalize">{emotion}</span>
                              <span className="text-sm">{String(percentage)}%</span>
                            </div>
                            <Progress 
                              value={Number(percentage)} 
                              className="h-1"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              )}
              
              {/* Cognitive distortions section */}
              {analysisResult?.cognitiveDistortions && analysisResult.cognitiveDistortions.length > 0 && (
                <Card className="p-4">
                  <h3 className="text-lg font-semibold mb-4">Thought Patterns</h3>
                  <div className="space-y-4">
                    {analysisResult.cognitiveDistortions.map((distortion: any, index: number) => (
                      <div key={index} className="border-b pb-3 last:border-b-0 last:pb-0">
                        <h4 className="font-medium">{distortion.type}</h4>
                        <p className="text-sm text-muted-foreground italic my-1">
                          "{distortion.example}"
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Alternative perspective:</span> {distortion.reframe}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
              
              {/* Additional sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResult?.strengths && analysisResult.strengths.length > 0 && (
                  <Card className="p-4">
                    <h3 className="text-lg font-semibold mb-2">Strengths</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {analysisResult.strengths.map((strength: string, index: number) => (
                        <li key={index} className="text-sm">{strength}</li>
                      ))}
                    </ul>
                  </Card>
                )}
                
                {analysisResult?.recommendedExercises && analysisResult.recommendedExercises.length > 0 && (
                  <Card className="p-4">
                    <h3 className="text-lg font-semibold mb-2">Recommended Exercises</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {analysisResult.recommendedExercises.map((exercise: string, index: number) => (
                        <li key={index} className="text-sm">{exercise}</li>
                      ))}
                    </ul>
                  </Card>
                )}
                
                {analysisResult?.suggestion && (
                  <Card className="p-4 col-span-1 md:col-span-2">
                    <h3 className="text-lg font-semibold mb-2">Suggestion</h3>
                    <p className="text-sm text-muted-foreground">{analysisResult.suggestion}</p>
                  </Card>
                )}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="visualizations" className="mt-4">
          {(imagesLoading || generateImageMutation.isPending) ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-muted-foreground">Loading visualizations...</p>
            </div>
          ) : !imagesData?.images || imagesData.images.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 p-6 bg-muted rounded-lg">
              <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">No visualizations available</h3>
              <p className="text-muted-foreground text-center mb-4">
                Generate visual representations of this journal entry to see how it looks.
              </p>
              <Button 
                onClick={() => generateImageMutation.mutate()} 
                className="border-2 border-primary/50 shadow-sm hover:border-primary"
                variant="outline"
              >
                Generate Visualization
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {imagesData.images.map((image: any) => (
                <Card key={image.id} className="overflow-hidden">
                  <div className="aspect-square relative">
                    <img 
                      src={image.url} 
                      alt={`Journal visualization in ${image.style} style`}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium">
                      <span className="capitalize">{image.style}</span> style
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Created {new Date(image.createdAt).toLocaleString()}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          {analysesLoading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-muted-foreground">Loading analysis history...</p>
            </div>
          ) : !analysesData?.analyses || analysesData.analyses.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 p-6 bg-muted rounded-lg">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">No analysis history</h3>
              <p className="text-muted-foreground text-center mb-4">
                Run an analysis on this journal entry to see its history here.
              </p>
              <Button 
                onClick={() => analyzeJournalMutation.mutate()}
                className="bg-primary shadow-md hover:shadow-lg hover:bg-primary/90"
              >
                Analyze Journal
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {analysesData.analyses.map((analysis: any) => {
                let result: any = {};
                try {
                  // Use data field (from the API)
                  if (analysis.data) {
                    if (typeof analysis.data === 'string') {
                      result = JSON.parse(analysis.data);
                    } else {
                      result = analysis.data;
                    }
                  } 
                  // Fallback to old field names (for backward compatibility)
                  else if (analysis.analysisData) {
                    if (typeof analysis.analysisData === 'string') {
                      result = JSON.parse(analysis.analysisData);
                    } else {
                      result = analysis.analysisData;
                    }
                  } 
                  else if (analysis.result) {
                    if (typeof analysis.result === 'string') {
                      result = JSON.parse(analysis.result);
                    } else {
                      result = analysis.result || {};
                    }
                  }
                  console.log(`Analysis history item ${analysis.id}:`, result);
                } catch (error) {
                  console.error("Failed to parse analysis result in history:", error);
                  result = {}; // Fallback to empty object
                }
                
                return (
                  <Card key={analysis.id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">Analysis #{analysis.id}</h3>
                      <Badge variant="outline">
                        {new Date(analysis.createdAt).toLocaleString()}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <h4 className="text-sm font-medium mb-1">Mood Score</h4>
                        <Progress value={result?.moodScore || 0} className="h-2 mb-1" />
                        <p className="text-sm text-right">{result?.moodScore || 0}/100</p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium mb-1">Primary Emotion</h4>
                        <Badge variant="outline" className="capitalize">
                          {result?.primaryEmotion || 'Unknown'}
                        </Badge>
                      </div>
                      
                      {result?.summary && (
                        <div className="md:col-span-3">
                          <h4 className="text-sm font-medium mb-1">Summary</h4>
                          <p className="text-sm text-muted-foreground">{result.summary}</p>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default JournalAnalysis;