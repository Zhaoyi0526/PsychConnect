import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Database, RefreshCw, Key } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function PsychTestAdmin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isRunningCrawler, setIsRunningCrawler] = useState(false);
  const [hasTraitifyKeys, setHasTraitifyKeys] = useState<boolean | null>(null);
  const [checkingKeys, setCheckingKeys] = useState(false);

  // Check for Traitify API keys on component mount
  useEffect(() => {
    const checkApiKeys = async () => {
      setCheckingKeys(true);
      try {
        const response = await apiRequest('GET', '/api/check-secrets', {
          keys: ['TRAITIFY_PUBLIC_KEY', 'TRAITIFY_SECRET_KEY']
        });
        const data = await response.json();
        setHasTraitifyKeys(data.exists === true);
      } catch (error) {
        console.error('Error checking API keys:', error);
        setHasTraitifyKeys(false);
      } finally {
        setCheckingKeys(false);
      }
    };
    
    checkApiKeys();
  }, []);

  // Only admins can access this page
  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-2 border-primary/40 shadow-md">
          <CardHeader>
            <CardTitle>Unauthorized Access</CardTitle>
            <CardDescription>
              You need administrator privileges to access this page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Function to trigger the test crawler
  const triggerCrawler = async () => {
    setIsRunningCrawler(true);
    
    try {
      const response = await apiRequest('POST', '/api/psychology-tests/crawler/run');
      const data = await response.json();
      
      toast({
        title: 'Crawler Started',
        description: 'The psychology test crawler has been started successfully. This process runs in the background and may take a few minutes to complete.',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error triggering crawler:', error);
      toast({
        title: 'Error',
        description: 'Failed to start the psychology test crawler. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsRunningCrawler(false);
    }
  };

  // Function to request Traitify API keys
  const requestApiKeys = async () => {
    try {
      // Create a message to inform the user that we're asking for API keys
      toast({
        title: 'Requesting API Keys',
        description: 'Please provide your Traitify API keys in the chat window that appears.',
        variant: 'default',
      });
      
      // Use the external alert system to ask for Traitify API keys 
      // (the actual implementation will be handled by Replit's assistants)
      
      // Attempt to call a POST API endpoint to trigger the key request
      await fetch('/api/request-traitify-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Requesting Traitify API keys'
        }),
        credentials: 'include',
      });
      
    } catch (error) {
      console.error('Error requesting API keys:', error);
      toast({
        title: 'Request Failed',
        description: 'Failed to request Traitify API keys. Please try again later.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <Card className="border-2 border-primary/40 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Psychology Test Crawler
          </CardTitle>
          <CardDescription>
            Use this tool to crawl professional psychological tests from authorized sources and update the test database.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-4">
              <h3 className="font-medium mb-2">What does the crawler do?</h3>
              <p className="text-sm text-muted-foreground">
                The psychology test crawler fetches professional assessment questions from authorized sources
                and updates our test database with high-quality content. This ensures that our tests meet
                professional standards and provide valuable insights to users.
              </p>
            </div>
            
            <div className="rounded-lg bg-muted p-4">
              <h3 className="font-medium mb-2">When should you run it?</h3>
              <p className="text-sm text-muted-foreground">
                The crawler runs automatically once a day, but you can manually trigger it after adding new 
                spider implementations or when you want to refresh the test database immediately.
              </p>
            </div>

            {hasTraitifyKeys === false && (
              <Alert variant="warning" className="bg-yellow-50 border-yellow-200">
                <Key className="h-4 w-4 text-yellow-600" />
                <AlertTitle className="text-yellow-800">Traitify API Keys Missing</AlertTitle>
                <AlertDescription className="text-yellow-700 text-sm">
                  The crawler can work with basic tests, but to access professional-grade Traitify tests 
                  (MBTI and Big Five), you'll need to add API keys. 
                  <Button 
                    variant="link" 
                    className="text-yellow-700 font-medium underline p-0 m-0 h-auto"
                    onClick={requestApiKeys}
                  >
                    Add Traitify API Keys
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {hasTraitifyKeys === true && (
              <Alert variant="default" className="bg-green-50 border-green-200">
                <Key className="h-4 w-4 text-green-600" />
                <AlertTitle className="text-green-800">Traitify API Ready</AlertTitle>
                <AlertDescription className="text-green-700 text-sm">
                  Traitify API keys are configured. The crawler will use these to fetch professional-grade tests.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="text-sm text-muted-foreground">
            This is an admin-only feature
          </div>
          <Button
            onClick={triggerCrawler}
            disabled={isRunningCrawler}
            className="border-2 border-primary/50 shadow-sm"
          >
            {isRunningCrawler ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Running Crawler...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Run Crawler Now
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <Card className="border-2 border-primary/40 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API Configuration
          </CardTitle>
          <CardDescription>
            Configure external API integrations for professional psychological tests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-md p-4">
              <h3 className="font-medium text-base mb-2 flex items-center">
                <Key className="h-4 w-4 mr-2" />
                Traitify API
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Traitify provides professional-grade personality tests including MBTI (93-item) and Big Five (IPIP-50) assessments.
                You'll need both a public and a secret key to access their API.
              </p>
              <div className="bg-muted p-3 rounded-md mb-4 text-xs font-mono">
                <div className="mb-2"><span className="text-blue-600">GET</span> https://api.traitify.com/v1/decks</div>
                <div><span className="text-blue-600">GET</span> https://api.traitify.com/v1/decks/:deck_id/slides</div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                When credentials are available, the crawler will fetch questions directly from Traitify's API.
                Otherwise, it will use standardized fallback questions from authoritative sources.
              </p>
              
              {checkingKeys ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary/70" />
                </div>
              ) : (
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Traitify Public Key</div>
                    <div className="text-sm font-medium">
                      {hasTraitifyKeys ? (
                        <span className="text-green-600">✓ Configured</span>
                      ) : (
                        <span className="text-amber-600">Missing</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Traitify Secret Key</div>
                    <div className="text-sm font-medium">
                      {hasTraitifyKeys ? (
                        <span className="text-green-600">✓ Configured</span>
                      ) : (
                        <span className="text-amber-600">Missing</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              {!hasTraitifyKeys && (
                <Button
                  onClick={requestApiKeys}
                  className="mt-4 border-2 border-primary/50 shadow-sm"
                  size="sm"
                >
                  <Key className="mr-2 h-4 w-4" />
                  Add Traitify API Keys
                </Button>
              )}
            </div>
            
            <div className="border rounded-md p-4 mt-6">
              <h3 className="font-medium text-base mb-2 flex items-center">
                <Database className="h-4 w-4 mr-2" />
                Available Test Types
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                <div className="bg-muted rounded p-3">
                  <div className="font-medium text-sm">MBTI (Myers-Briggs)</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {hasTraitifyKeys ? 'Using Traitify 93-item official inventory' : 'Using standard MBTI fallback questions'}
                  </div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="font-medium text-sm">Big Five (OCEAN)</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {hasTraitifyKeys ? 'Using Traitify IPIP-50 inventory' : 'Using IPIP-50 fallback questions'}
                  </div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="font-medium text-sm">Anxiety Assessment</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Using GAD-7 standardized inventory
                  </div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="font-medium text-sm">Depression Screening</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Using PHQ-9 standardized inventory
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}