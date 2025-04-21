import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription,
  DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Search as SearchIcon, 
  Loader2, 
  FileText, 
  MessageSquare, 
  Newspaper, 
  UsersRound, 
  BookOpen,
  Brain
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useDebounce } from "@/hooks/use-debounce";

interface SearchResult {
  id: number;
  title: string;
  type: 'journal' | 'question' | 'article' | 'community' | 'resource' | 'psychology-test';
  url: string;
  snippet?: string;
}

interface SearchDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SearchDialog({ open: externalOpen, onOpenChange: externalOnOpenChange }: SearchDialogProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const onOpenChange = (newOpen: boolean) => {
    setInternalOpen(newOpen);
    if (externalOnOpenChange) {
      externalOnOpenChange(newOpen);
    }
  };
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedResultIndex, setSelectedResultIndex] = useState(-1);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setSelectedResultIndex(-1);
    }
  }, [open]);

  // Search when debounced query changes
  useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResults([]);
      return;
    }

    const performSearch = async () => {
      setIsLoading(true);
      try {
        const response = await apiRequest(
          "GET", 
          `/api/search?q=${encodeURIComponent(debouncedQuery)}`
        );
        const data = await response.json();
        setResults(data || []);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedResultIndex(prev => 
        prev < results.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedResultIndex(prev => 
        prev > 0 ? prev - 1 : prev
      );
    } else if (e.key === "Enter") {
      if (selectedResultIndex >= 0 && selectedResultIndex < results.length) {
        handleResultClick(results[selectedResultIndex]);
      } else if (results.length > 0) {
        handleResultClick(results[0]);
      }
    }
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    setLocation(result.url);
    onOpenChange(false);
  };

  // Get icon based on result type
  const getResultIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'journal':
        return <FileText className="h-4 w-4 mr-2 text-emerald-500" />;
      case 'question':
        return <MessageSquare className="h-4 w-4 mr-2 text-blue-500" />;
      case 'article':
        return <Newspaper className="h-4 w-4 mr-2 text-amber-500" />;
      case 'community':
        return <UsersRound className="h-4 w-4 mr-2 text-rose-500" />;
      case 'resource':
        return <BookOpen className="h-4 w-4 mr-2 text-violet-500" />;
      case 'psychology-test':
        return <Brain className="h-4 w-4 mr-2 text-primary" />;
      default:
        return <SearchIcon className="h-4 w-4 mr-2 text-muted-foreground" />;
    }
  };

  // Get localized type name
  const getTypeName = (type: SearchResult['type']) => {
    const typeMap: Record<SearchResult['type'], string> = {
      'journal': t("search.types.journal"),
      'question': t("search.types.question"),
      'article': t("search.types.article"),
      'community': t("search.types.community"),
      'resource': t("search.types.resource"),
      'psychology-test': t("search.types.psychologyTest")
    };

    return typeMap[type] || type;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <SearchIcon className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]" aria-labelledby="search-title" aria-describedby="search-description">
        <div id="search-title" className="sr-only">Search</div>
        <div id="search-description" className="sr-only">
          Search for content across the platform
        </div>
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-2 border rounded-md">
            <SearchIcon className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
            <Input
              className="flex h-12 w-full border-0 bg-transparent py-3 text-base ring-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Search for anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            {isLoading && <Loader2 className="mr-3 h-5 w-5 animate-spin text-muted-foreground" />}
          </div>
          
          {results.length > 0 ? (
            <ScrollArea className="h-[350px]">
              <div className="space-y-1">
                {results.map((result, index) => (
                  <div
                    key={`${result.type}-${result.id}`}
                    className={`flex flex-col cursor-pointer rounded-md p-3 text-sm ${
                      index === selectedResultIndex 
                        ? "bg-muted" 
                        : "hover:bg-muted"
                    }`}
                    onClick={() => handleResultClick(result)}
                    onMouseEnter={() => setSelectedResultIndex(index)}
                  >
                    <div className="flex items-center">
                      {getResultIcon(result.type)}
                      <span className="font-medium">{result.title}</span>
                      <span className="ml-auto text-xs text-muted-foreground">
                        {getTypeName(result.type)}
                      </span>
                    </div>
                    {result.snippet && (
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2 pl-6">
                        {result.snippet}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : query.length > 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <SearchIcon className="h-12 w-12 mb-4 opacity-20" />
              <p>No results found</p>
            </div>
          ) : null}
          
          <div className="mt-6 text-xs text-muted-foreground flex justify-between">
            <div>
              <span className="px-2 py-1 bg-muted rounded mr-1">↑</span>
              <span className="px-2 py-1 bg-muted rounded mr-2">↓</span>
              Navigate
            </div>
            <div>
              <span className="px-2 py-1 bg-muted rounded mr-2">Enter</span>
              Select
            </div>
            <div>
              <span className="px-2 py-1 bg-muted rounded mr-2">Esc</span>
              Close
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}