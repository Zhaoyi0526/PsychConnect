import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { Loader2, Send, Share2, Brain, User, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { format } from 'date-fns';
import { Link } from 'wouter';
import Markdown from 'react-markdown';
import { checkAuthentication } from '@/lib/auth-utils';

interface ChatMessage {
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp?: string;
}

interface TestResult {
  id: number;
  testId: number;
  title?: string;
  completedAt: string;
  interpretationSummary: string;
  category?: string;
}

const AIClinic: React.FC = () => {
  // Direct API authentication with optimized check
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();
  
  // Check authentication on component mount with optimized implementation
  useEffect(() => {
    let isMounted = true;
    
    const checkAuth = async () => {
      try {
        const userData = await checkAuthentication();
        if (isMounted) {
          setUser(userData);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Authentication check failed:", err);
          setIsLoading(false);
        }
      }
    };
    
    checkAuth();
    
    // Cleanup function to prevent state updates if component unmounts during auth check
    return () => {
      isMounted = false;
    };
  }, []);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI psychology assistant. How can I help you today?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [apiStatus, setApiStatus] = useState<{
    status: 'error' | 'ok';
    message: string;
  } | null>(null);

  // Fetch user's test results
  const { data: testResults, isLoading: resultsLoading } = useQuery({
    queryKey: ['/api/user/psychology-test-results'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
    enabled: !!user
  });

  // AI chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ messages, testResultId }: { messages: ChatMessage[], testResultId?: string }) => {
      const response = await apiRequest('POST', '/api/ai/chat', {
        messages,
        testResultId: testResultId && testResultId !== 'none' ? parseInt(testResultId) : undefined
      });
      return response.json();
    },
    onSuccess: (data) => {
      const newMessage: ChatMessage = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date().toISOString()
      };
      setMessages(prevMessages => [...prevMessages, newMessage]);
      setIsTyping(false);
    },
    onError: (error) => {
      // Check for specific OpenAI API error messages
      let errorMessage = 'Failed to get a response from AI. Please try again.';
      
      if (error.message.includes('insufficient_quota')) {
        errorMessage = 'OpenAI API quota exceeded. Please contact the administrator for a new API key.';
        setApiStatus({
          status: 'error',
          message: 'OpenAI API quota exceeded. The AI features are currently unavailable.'
        });
      } else if (error.message.includes('invalid_api_key')) {
        errorMessage = 'Invalid OpenAI API key. Please contact the administrator.';
        setApiStatus({
          status: 'error',
          message: 'Invalid OpenAI API key. The AI features are currently unavailable.'
        });
      } else if (error.message.includes('rate_limit')) {
        errorMessage = 'OpenAI API rate limit reached. Please try again in a moment.';
        setApiStatus({
          status: 'error',
          message: 'OpenAI API rate limit reached. Please try again later.'
        });
      }
      
      toast({
        title: 'AI Response Error',
        description: errorMessage,
        variant: 'destructive'
      });
      setIsTyping(false);
    }
  });

  // Generate insights mutation
  const insightsMutation = useMutation({
    mutationFn: async (resultId: string) => {
      const response = await apiRequest('POST', `/api/ai/insights/${resultId}`, {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Success',
        description: 'AI insights generated successfully',
      });
      
      // Add the insights to the chat
      if (data.insights) {
        const insightsMessage: ChatMessage = {
          role: 'assistant',
          content: `Here are my insights on your test results:\n\n${data.insights}`,
          timestamp: new Date().toISOString()
        };
        setMessages(prevMessages => [...prevMessages, insightsMessage]);
      }
      
      // Refresh test results
      queryClient.invalidateQueries({ queryKey: ['/api/user/psychology-test-results'] });
      
      // Switch to chat tab to show the insights
      setActiveTab('chat');
      
      setIsTyping(false);
    },
    onError: (error) => {
      // Check for specific OpenAI API error messages
      let errorMessage = 'Failed to generate insights. Please try again.';
      
      if (error.message.includes('insufficient_quota')) {
        errorMessage = 'OpenAI API quota exceeded. Please contact the administrator for a new API key.';
        setApiStatus({
          status: 'error',
          message: 'OpenAI API quota exceeded. The AI features are currently unavailable.'
        });
      } else if (error.message.includes('invalid_api_key')) {
        errorMessage = 'Invalid OpenAI API key. Please contact the administrator.';
        setApiStatus({
          status: 'error',
          message: 'Invalid OpenAI API key. The AI features are currently unavailable.'
        });
      } else if (error.message.includes('rate_limit')) {
        errorMessage = 'OpenAI API rate limit reached. Please try again in a moment.';
        setApiStatus({
          status: 'error',
          message: 'OpenAI API rate limit reached. Please try again later.'
        });
      }
      
      toast({
        title: 'AI Insights Error',
        description: errorMessage,
        variant: 'destructive'
      });
      setIsTyping(false);
    }
  });

  // Enhanced scroll handling with smooth animation
  useEffect(() => {
    // Find the scroll area container
    if (messagesEndRef.current) {
      // Get the scroll container - this is the direct parent with scrollable content
      const scrollContainer = messagesEndRef.current.closest('.scroll-area-viewport');
      
      if (scrollContainer) {
        // Use a small timeout to ensure content is rendered before scrolling
        setTimeout(() => {
          // Scroll the container to the bottom with smooth animation
          scrollContainer.scrollTo({
            top: scrollContainer.scrollHeight,
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  }, [messages, isTyping]);

  const handleSendMessage = () => {
    if (!input.trim()) return;
    
    const newMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prevMessages => [...prevMessages, newMessage]);
    setInput('');
    setIsTyping(true);
    
    // Send message to backend
    chatMutation.mutate({
      messages: [...messages, newMessage].map(({ role, content }) => ({ role, content })),
      testResultId: selectedTestId || undefined
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleShareTestResults = () => {
    if (!selectedTestId || selectedTestId === 'none') {
      toast({
        title: 'No test selected',
        description: 'Please select a test to share its results',
        variant: 'destructive'
      });
      return;
    }
    
    setIsTyping(true);
    insightsMutation.mutate(selectedTestId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
        <p className="mb-6">Please log in to access the AI Clinic</p>
        <Button asChild>
          <Link href="/auth">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-6 max-w-6xl">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">AI Clinic</h1>
          <p className="text-muted-foreground">
            Chat with an AI psychology assistant about mental health topics or your test results
          </p>
          
          {apiStatus && apiStatus.status === 'error' && (
            <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>API Connection Error</AlertTitle>
              <AlertDescription>
                {apiStatus.message}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Tabs defaultValue="chat" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat" className="border-2 border-primary/50">Chat</TabsTrigger>
            <TabsTrigger value="test-results" className="border-2 border-primary/50">Share Test Results</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="mt-6">
            <Card className="border shadow-[0_3px_10px_rgba(0,0,0,0.03)]">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Chat messages area - takes up 3/4 on desktop */}
                  <div className="md:col-span-3 flex flex-col space-y-4">
                    <ScrollArea className="h-[600px] pr-4">
                      <div className="flex flex-col space-y-4">
                        {messages.map((message, i) => (
                          <div 
                            key={i} 
                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div 
                              className={`flex items-start gap-3 max-w-[80%] ${
                                message.role === 'user' 
                                  ? 'flex-row-reverse' 
                                  : 'flex-row'
                              }`}
                            >
                              <div className={`rounded-full p-2 ${message.role === 'user' ? 'bg-primary' : 'bg-muted'}`}>
                                {message.role === 'user' ? (
                                  <User className="h-5 w-5 text-white" />
                                ) : (
                                  <Brain className="h-5 w-5 text-foreground" />
                                )}
                              </div>
                              <div 
                                className={`p-4 rounded-lg border ${
                                  message.role === 'user' 
                                    ? 'bg-primary text-white border-primary/80' 
                                    : 'bg-muted text-foreground border-muted-foreground/20'
                                }`}
                              >
                                <div className="prose prose-sm max-w-none dark:prose-invert break-words">
                                  <Markdown>{message.content}</Markdown>
                                </div>
                                {message.timestamp && (
                                  <div className={`text-xs mt-2 ${
                                    message.role === 'user' 
                                      ? 'text-white/80' 
                                      : 'text-muted-foreground'
                                  }`}>
                                    {format(new Date(message.timestamp), 'h:mm a')}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        {isTyping && (
                          <div className="flex justify-start">
                            <div className="flex items-start gap-3">
                              <div className="rounded-full p-2 bg-muted">
                                <Brain className="h-5 w-5 text-foreground" />
                              </div>
                              <div className="p-4 rounded-lg bg-muted text-foreground border border-muted-foreground/20">
                                <div className="flex items-center space-x-2">
                                  <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                  <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '200ms' }}></div>
                                  <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '400ms' }}></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }} className="flex space-x-2">
                      <Textarea 
                        value={input} 
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message..."
                        className="resize-none border border-muted-foreground/20 focus-visible:border-primary/50"
                        disabled={isTyping}
                      />
                      <Button 
                        type="submit"
                        size="icon" 
                        className="h-full aspect-square"
                        disabled={isTyping || !input.trim()}
                      >
                        <Send className="h-5 w-5" />
                      </Button>
                    </form>
                  </div>

                  {/* Test selection sidebar - takes up 1/4 on desktop */}
                  <div className="md:col-span-1">
                    <div className="flex flex-col space-y-4">
                      <h3 className="text-lg font-semibold">Your Test Results</h3>
                      <p className="text-sm text-muted-foreground">
                        Select a test to reference in your conversation
                      </p>
                      
                      {resultsLoading ? (
                        <div className="flex justify-center p-4">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : testResults && Array.isArray(testResults) && testResults.length > 0 ? (
                        <div className="space-y-2">
                          <Select value={selectedTestId || ''} onValueChange={setSelectedTestId}>
                            <SelectTrigger className="border-2 border-primary/50 shadow-sm">
                              <SelectValue placeholder="Select a test" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              {testResults.map((result: any) => (
                                <SelectItem key={result.result.id} value={result.result.id.toString()}>
                                  {result.test?.title || 'Unknown Test'} ({result.result.createdAt ? 
                                    format(new Date(result.result.createdAt), 'MMM d, yyyy') : 'Unknown date'})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full border-2 border-primary/50 shadow-sm" 
                            onClick={() => setActiveTab('test-results')}
                          >
                            <Share2 className="h-4 w-4 mr-2" />
                            Share Full Results
                          </Button>
                        </div>
                      ) : (
                        <div className="rounded-lg border p-4 text-center">
                          <p className="text-sm text-muted-foreground mb-3">
                            You haven't taken any psychological tests yet
                          </p>
                          <Button asChild variant="outline" size="sm" className="border-2 border-primary/50 shadow-sm">
                            <Link href="/psychology-tests">Take a Test</Link>
                          </Button>
                        </div>
                      )}
                      
                      <div className="rounded-lg bg-muted p-4 text-sm">
                        <h4 className="font-medium mb-2">Tips for better conversations</h4>
                        <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                          <li>Be specific about your questions</li>
                          <li>Share your thoughts and feelings</li>
                          <li>Share test results for personalized insights</li>
                          <li>Remember: this is not a replacement for professional help</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="test-results" className="mt-6">
            <Card className="border shadow-[0_3px_10px_rgba(0,0,0,0.03)]">
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold">Share Test Results with AI</h2>
                    <p className="text-muted-foreground">
                      Get in-depth analysis and personalized insights based on your test results
                    </p>
                  </div>
                  
                  {resultsLoading ? (
                    <div className="flex justify-center p-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : testResults && Array.isArray(testResults) && testResults.length > 0 ? (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <label className="block text-sm font-medium">
                          Select a test result for AI analysis
                        </label>
                        <Select 
                          value={selectedTestId || ''} 
                          onValueChange={setSelectedTestId}
                        >
                          <SelectTrigger className="w-full border-2 border-primary/50 shadow-sm">
                            <SelectValue placeholder="Choose a test result" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {testResults.map((result: any) => (
                              <SelectItem key={result.result.id} value={result.result.id.toString()}>
                                {result.test?.title || 'Unknown Test'} ({result.result.createdAt ? 
                                  format(new Date(result.result.createdAt), 'MMM d, yyyy') : 'Unknown date'})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {selectedTestId && selectedTestId !== 'none' && (
                        <div className="rounded-lg border p-4 space-y-4">
                          {testResults.map((result: any) => 
                            result.result.id.toString() === selectedTestId ? (
                              <div key={result.result.id} className="space-y-2">
                                <h3 className="font-medium">{result.test?.title || 'Test'}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Completed on {result.result.completedAt ? 
                                    format(new Date(result.result.completedAt), 'PPP') : 'Unknown date'}
                                </p>
                                <p className="text-sm">
                                  Category: {result.test?.category || 'Psychological Assessment'}
                                </p>
                              </div>
                            ) : null
                          )}
                          
                          <div className="pt-2">
                            <Button 
                              onClick={handleShareTestResults}
                              disabled={isTyping || insightsMutation.isPending}
                              className="w-full border-2 border-primary/50 shadow-sm"
                            >
                              {insightsMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Generating Insights...
                                </>
                              ) : (
                                <>
                                  <Brain className="mr-2 h-4 w-4" />
                                  Get AI Insights
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-4">
                      <h3 className="text-lg font-medium">No Test Results Available</h3>
                      <p className="text-muted-foreground">
                        You need to complete a psychological test before you can get AI insights
                      </p>
                      <Button asChild className="border-2 border-primary/50 shadow-sm">
                        <Link href="/psychology-tests">Take a Test Now</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AIClinic;