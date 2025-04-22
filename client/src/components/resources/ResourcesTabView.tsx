import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import ResourceList from '../lists/ResourceList';
import NeuropsychologyResourcesList from './NeuropsychologyResourcesList';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { eventBus } from '@/lib/events';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';

export default function ResourcesTabView() {
  const [activeTab, setActiveTab] = useState('general');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [savedResources, setSavedResources] = useState<any[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  
  const { data: generalResources = [], isLoading: isLoadingGeneralResources } = useQuery({
    queryKey: ['/api/resources', { source: 'general' }],
    staleTime: 60 * 1000, // 1 minute
    queryFn: async () => {
      const response = await fetch('/api/resources?source=general');
      if (!response.ok) {
        throw new Error('Failed to fetch general resources');
      }
      return response.json();
    },
    enabled: activeTab === 'general'
  });

  // Function to fetch user auth status
  const checkAuthentication = async () => {
    try {
      const response = await fetch('/api/user', {
        credentials: 'include'
      });
      
      setIsAuthenticated(response.ok);
      return response.ok;
    } catch (error) {
      console.error('Error checking auth status:', error);
      return false;
    }
  };

  // Function to fetch saved resources
  const fetchSavedResources = async () => {
    if (activeTab !== 'saved') return;
    
    try {
      setIsLoadingSaved(true);
      
      // Fetch user's saved interactions
      const response = await fetch('/api/user/interactions?interactionType=save&contentType=resource', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false);
          return;
        }
        throw new Error('Failed to fetch saved resources');
      }
      
      const savedInteractions = await response.json();
      
      if (!Array.isArray(savedInteractions) || savedInteractions.length === 0) {
        setSavedResources([]);
        setIsLoadingSaved(false);
        return;
      }
      
      console.log('Saved resource interactions:', savedInteractions);
      
      // Get the resource IDs from interactions
      const resourceIds = savedInteractions.map(item => item.contentId);
      
      // Fetch actual resource data for each saved resource
      const resourcesData = await Promise.all(
        resourceIds.map(async (id) => {
          try {
            const res = await fetch(`/api/resources/${id}`, {
              credentials: 'include'
            });
            
            if (!res.ok) return null;
            
            const resource = await res.json();
            return resource;
          } catch (err) {
            console.error(`Error fetching resource ${id}:`, err);
            return null;
          }
        })
      );
      
      // Filter out null values and set state
      const validResources = resourcesData.filter(r => r !== null);
      console.log('Fetched saved resources:', validResources);
      setSavedResources(validResources);
    } catch (error) {
      console.error('Error fetching saved resources:', error);
    } finally {
      setIsLoadingSaved(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === 'saved') {
      checkAuthentication().then(isAuth => {
        if (isAuth) {
          fetchSavedResources();
        }
      });
    }
  };
  
  // Check authentication on mount
  useEffect(() => {
    checkAuthentication();
  }, []);
  
  // Listen for saved items changes
  useEffect(() => {
    const handleSavedItemsChanged = () => {
      console.log('ResourcesTabView: Saved items changed event received');
      if (activeTab === 'saved' && isAuthenticated) {
        fetchSavedResources();
      }
    };
    
    // Subscribe to the event
    const unsubscribe = eventBus.subscribe('saved-items-changed', handleSavedItemsChanged);
    
    // Cleanup on component unmount
    return () => {
      unsubscribe();
    };
  }, [activeTab, isAuthenticated]);
  
  // Load saved resources when tab is active and user is authenticated
  useEffect(() => {
    if (activeTab === 'saved' && isAuthenticated) {
      fetchSavedResources();
    }
  }, [activeTab, isAuthenticated]);

  return (
    <Tabs defaultValue="general" className="w-full" onValueChange={handleTabChange}>
      <TabsList className="mb-6 w-full justify-start">
        <TabsTrigger value="general">General Resources</TabsTrigger>
        <TabsTrigger value="neuropsychology">Neuropsychology</TabsTrigger>
        <TabsTrigger value="saved">Saved Items</TabsTrigger>
      </TabsList>
      
      <TabsContent value="neuropsychology" className="mt-0">
        <NeuropsychologyResourcesList />
      </TabsContent>
      
      <TabsContent value="general" className="mt-0">
        {isLoadingGeneralResources ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[200px] w-full rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ResourceList resources={generalResources as any} />
        )}
      </TabsContent>
      
      <TabsContent value="saved" className="mt-0">
        {!isAuthenticated ? (
          <div className="text-center p-10 border rounded-md bg-muted/10">
            <h3 className="text-xl mb-2">Your Saved Resources</h3>
            <p className="text-muted-foreground mb-4">
              Login to view your saved resources from all categories in one place.
            </p>
            <Button asChild>
              <Link to="/auth">
                <Bookmark className="mr-2 h-4 w-4" />
                Sign in to see saved items
              </Link>
            </Button>
          </div>
        ) : isLoadingSaved ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[200px] w-full rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : savedResources.length > 0 ? (
          <ResourceList resources={savedResources} />
        ) : (
          <Card>
            <CardContent className="text-center py-10">
              <Bookmark className="mx-auto h-8 w-8 mb-2 text-muted-foreground" />
              <h3 className="text-xl mb-2">No Saved Resources Yet</h3>
              <p className="text-muted-foreground mb-4">
                You haven't saved any resources yet. Browse our resources and click the bookmark icon to save items for later.
              </p>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
}