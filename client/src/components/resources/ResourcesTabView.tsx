import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import ResourceList from '../lists/ResourceList';
import NeuropsychologyResourcesList from './NeuropsychologyResourcesList';
import { Skeleton } from '@/components/ui/skeleton';

export default function ResourcesTabView() {
  const [activeTab, setActiveTab] = useState('general');
  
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

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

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
        <div className="text-center p-10 border rounded-md bg-muted/10">
          <h3 className="text-xl mb-2">Your Saved Resources</h3>
          <p className="text-muted-foreground">
            Login to view your saved resources from all categories in one place.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );
}