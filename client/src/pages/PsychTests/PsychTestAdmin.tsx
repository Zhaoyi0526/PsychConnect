import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Database, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';

export default function PsychTestAdmin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isRunningCrawler, setIsRunningCrawler] = useState(false);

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

  return (
    <div className="container mx-auto px-4 py-8">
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
    </div>
  );
}