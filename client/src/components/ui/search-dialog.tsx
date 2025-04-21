import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Search, Newspaper, HelpCircle, BookOpen, Users, MessageSquare, FileText } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

interface SearchResult {
  id: number;
  title: string;
  type: 'journal' | 'question' | 'article' | 'community' | 'resource';
  url: string;
}

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'journal':
        return <FileText className="mr-2 h-4 w-4" />;
      case 'question':
        return <HelpCircle className="mr-2 h-4 w-4" />;
      case 'article':
        return <Newspaper className="mr-2 h-4 w-4" />;
      case 'community':
        return <Users className="mr-2 h-4 w-4" />;
      case 'resource':
        return <BookOpen className="mr-2 h-4 w-4" />;
      default:
        return <Search className="mr-2 h-4 w-4" />;
    }
  };

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    const handler = setTimeout(async () => {
      setIsLoading(true);
      try {
        // Get search results from different content types
        const fetchJournals = apiRequest('GET', `/api/journals?search=${encodeURIComponent(searchQuery)}&limit=5`);
        const fetchQuestions = apiRequest('GET', `/api/questions?search=${encodeURIComponent(searchQuery)}&limit=5`);
        const fetchArticles = apiRequest('GET', `/api/articles?search=${encodeURIComponent(searchQuery)}&limit=5`);
        const fetchResources = apiRequest('GET', `/api/resources?search=${encodeURIComponent(searchQuery)}&limit=5`);
        const fetchCommunities = apiRequest('GET', `/api/communities?search=${encodeURIComponent(searchQuery)}&limit=5`);

        const [journalsResp, questionsResp, articlesResp, resourcesResp, communitiesResp] = await Promise.allSettled([
          fetchJournals,
          fetchQuestions,
          fetchArticles,
          fetchResources,
          fetchCommunities
        ]);

        const mergedResults: SearchResult[] = [];

        // Process journals
        if (journalsResp.status === 'fulfilled') {
          const journalsData = await journalsResp.value.json();
          journalsData.forEach((journal: any) => {
            mergedResults.push({
              id: journal.id,
              title: journal.title,
              type: 'journal',
              url: `/journals/${journal.id}`
            });
          });
        }

        // Process questions
        if (questionsResp.status === 'fulfilled') {
          const questionsData = await questionsResp.value.json();
          questionsData.forEach((question: any) => {
            mergedResults.push({
              id: question.id,
              title: question.title,
              type: 'question',
              url: `/qa/${question.id}`
            });
          });
        }

        // Process articles
        if (articlesResp.status === 'fulfilled') {
          const articlesData = await articlesResp.value.json();
          articlesData.forEach((article: any) => {
            mergedResults.push({
              id: article.id,
              title: article.title,
              type: 'article',
              url: `/articles/${article.id}`
            });
          });
        }

        // Process resources
        if (resourcesResp.status === 'fulfilled') {
          const resourcesData = await resourcesResp.value.json();
          resourcesData.forEach((resource: any) => {
            mergedResults.push({
              id: resource.id,
              title: resource.title,
              type: 'resource',
              url: `/resources/${resource.id}`
            });
          });
        }

        // Process communities
        if (communitiesResp.status === 'fulfilled') {
          const communitiesData = await communitiesResp.value.json();
          communitiesData.forEach((community: any) => {
            mergedResults.push({
              id: community.id,
              title: community.name,
              type: 'community',
              url: `/communities/${community.id}`
            });
          });
        }

        setResults(mergedResults);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const closeSearchDialog = () => {
    onOpenChange(false);
    // Wait a bit before clearing the search query to avoid UI flicker
    setTimeout(() => {
      setSearchQuery("");
      setResults([]);
    }, 300);
  }

  const handleSelect = (url: string) => {
    closeSearchDialog();
    // Navigation will be handled by the Link component
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0">
        <Command className="rounded-lg border shadow-md overflow-hidden">
          <CommandInput
            placeholder={t("search.placeholder") || "Search content..."}
            value={searchQuery}
            onValueChange={setSearchQuery}
            className="border-none focus:ring-0"
          />
          <CommandList>
            <CommandEmpty>
              {isLoading ? (
                <div className="p-6 text-center">
                  <div className="animate-pulse text-muted-foreground">
                    {t("search.searching") || "Searching..."}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-muted-foreground">
                    {t("search.noResults") || "No results found."}
                  </p>
                </div>
              )}
            </CommandEmpty>

            {results.length > 0 && (
              <>
                <CommandGroup heading={t("search.results") || "Search Results"}>
                  {results.map((item) => (
                    <Link key={`${item.type}-${item.id}`} to={item.url}>
                      <CommandItem
                        onSelect={() => handleSelect(item.url)}
                        className="cursor-pointer"
                      >
                        {getIconForType(item.type)}
                        <span className="truncate">{item.title}</span>
                        <span className="ml-auto text-xs text-muted-foreground capitalize">
                          {t(`search.${item.type}`) || item.type}
                        </span>
                      </CommandItem>
                    </Link>
                  ))}
                </CommandGroup>

                {searchQuery.length >= 3 && (
                  <div className="px-2 py-1.5 text-xs text-muted-foreground border-t">
                    <span className="select-none">
                      {t("search.tip") || "Press Enter to view all results"}
                    </span>
                  </div>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}