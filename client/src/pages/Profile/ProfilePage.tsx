import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "react-i18next";
import { 
  Edit, 
  Mail, 
  Calendar, 
  MapPin, 
  Link as LinkIcon, 
  BookOpen, 
  MessageSquare, 
  FileText,
  Users,
  Bookmark,
  Settings,
  Award,
} from "lucide-react";

// Importing placeholder data (this would normally come from an API)
// Instead of using useAuth, we'll implement direct API authentication
import { checkAuthentication } from "@/lib/auth-utils";

interface Community {
  id: number;
  name: string;
  description?: string;
  memberCount: number;
  imageUrl?: string;
}

interface Journal {
  id: number;
  title: string;
  createdAt: string;
  snippet?: string;
  mood?: string;
  tags?: string[];
}

interface Question {
  id: number;
  title: string;
  createdAt: string;
  answersCount: number;
}

interface Article {
  id: number;
  title: string;
  createdAt: string;
  readingTime: string;
}

// Note: All mock data has been removed in favor of real API data

const ProfilePage = () => {
  const [matched, params] = useRoute<{ username: string }>("/profile/:username");
  const username = params?.username;
  const { t } = useTranslation();
  
  // User state with direct API auth
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  
  // Content states
  const [communities, setCommunities] = useState<Community[]>([]);
  const [journals, setJournals] = useState<Journal[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [savedItems, setSavedItems] = useState<any[]>([]);

  // Fetch user data directly from API
  useEffect(() => {
    setIsLoading(true);
    
    // Check authentication directly with the API
    checkAuthentication()
      .then(userData => {
        if (userData) {
          console.log("Profile Page: Authentication successful", userData);
          setUser(userData);
          
          // Check if viewing own profile
          if (userData.username === username) {
            setIsOwnProfile(true);
          }
          
          // Once we have the user, fetch related data
          fetchRelatedData(userData);
        } else {
          console.log("Profile Page: User not authenticated");
          setUser(null);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Profile Page: Error checking authentication:", err);
        setUser(null);
        setIsLoading(false);
      });
  }, [username]);
  
  // Fetch content data related to the user
  const fetchRelatedData = (userData: any) => {
    // First clean up any stale saved items
    if (isOwnProfile) {
      fetch('/api/user/interactions/cleanup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      })
        .then(res => {
          if (!res.ok) {
            throw new Error('Failed to clean up saved items');
          }
          return res.json();
        })
        .then(data => {
          console.log("Saved items cleanup:", data.message);
          fetchData();
        })
        .catch(err => {
          console.error("Error cleaning up saved items:", err);
          fetchData();
        });
    } else {
      fetchData();
    }

    // Main data fetching function
    function fetchData() {
    // Fetch user's communities from API
    fetch('/api/communities')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Map API data to Community interface
          const communitiesData = data.slice(0, 3).map((community: any) => ({
            id: community.id,
            name: community.name,
            description: community.description,
            memberCount: community.membersCount || 0,
            imageUrl: community.image || undefined,
          }));
          setCommunities(communitiesData);
        } else {
          setCommunities([]);
        }
      })
      .catch(err => {
        console.error("Error fetching communities:", err);
        setCommunities([]);
      });
      
    // Fetch user's questions
    fetch('/api/questions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Filter and map API data to Question interface
          const questionsData = data
            .filter((q: any) => q.userId === userData?.id)
            .slice(0, 3)
            .map((question: any) => ({
              id: question.id,
              title: question.title,
              createdAt: question.createdAt || new Date().toISOString(),
              answersCount: question.answersCount || 0
            }));
          setQuestions(questionsData.length > 0 ? questionsData : []);
        } else {
          setQuestions([]);
        }
      })
      .catch(err => {
        console.error("Error fetching questions:", err);
        setQuestions([]);
      });
    
    // Fetch user's articles
    fetch('/api/articles')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Filter and map API data to Article interface
          const articlesData = data
            .filter((a: any) => a.userId === userData?.id)
            .slice(0, 3)
            .map((article: any) => ({
              id: article.id,
              title: article.title || "Untitled Article",
              createdAt: article.createdAt || new Date().toISOString(),
              readingTime: `${Math.ceil(((article.content || '').length) / 1000)} min`
            }));
          setArticles(articlesData.length > 0 ? articlesData : []);
        } else {
          setArticles([]);
        }
      })
      .catch(err => {
        console.error("Error fetching articles:", err);
        setArticles([]);
      });
      
    // Fetch user's journals
    fetch('/api/journals')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Filter and map API data to Journal interface
          const journalsData = data
            .filter((j: any) => j.userId === userData?.id)
            .slice(0, 3)
            .map((journal: any) => ({
              id: journal.id,
              title: journal.title || "Untitled Journal",
              createdAt: journal.createdAt || new Date().toISOString(),
              snippet: journal.content ? 
                journal.content.replace(/<[^>]*>/g, '').substring(0, 100) + "..." : 
                "No content",
              mood: journal.mood || "neutral",
              tags: journal.tags || []
            }));
          setJournals(journalsData);
        } else {
          setJournals([]);
        }
      })
      .catch(err => {
        console.error("Error fetching journals:", err);
        setJournals([]);
      });
      
    // Fetch user's saved items using credentials
    fetch('/api/user/interactions?interactionType=save', {
      credentials: 'include' // Important: include cookies for auth
    })
      .then(res => {
        if (!res.ok) {
          if (res.status === 401) {
            throw new Error('Authentication required');
          }
          throw new Error('Failed to fetch saved items');
        }
        return res.json();
      })
      .then(async (data) => {
        if (Array.isArray(data)) {
          setSavedItems(data);
          console.log("Saved items loaded:", data.length);
          
          // Get content details for all saved items
          const savedJournals = data.filter(item => item.contentType === 'journal');
          const savedQuestions = data.filter(item => item.contentType === 'question');
          const savedArticles = data.filter(item => item.contentType === 'article');
          
          // Fetch full content for saved journals
          if (savedJournals.length > 0) {
            const journalIds = savedJournals.map(item => item.contentId);
            const journalDetailsPromises = journalIds.map(id => 
              fetch(`/api/journals/${id}`).then(r => r.ok ? r.json() : null)
            );
            
            try {
              const journalDetails = await Promise.all(journalDetailsPromises);
              const validJournals = journalDetails.filter(j => j !== null);
              console.log("Fetched saved journal details:", validJournals.length);
              
              // Update journals state with additional saved journals
              setJournals(prevJournals => {
                const existingIds = new Set(prevJournals.map(j => j.id));
                const newJournals = validJournals.filter(j => !existingIds.has(j.id));
                return [...prevJournals, ...newJournals];
              });
            } catch (error) {
              console.error("Error fetching saved journal details:", error);
            }
          }
          
          // Fetch full content for saved questions
          if (savedQuestions.length > 0) {
            const questionIds = savedQuestions.map(item => item.contentId);
            const questionDetailsPromises = questionIds.map(id => 
              fetch(`/api/questions/${id}`).then(r => r.ok ? r.json() : null)
            );
            
            try {
              const questionDetails = await Promise.all(questionDetailsPromises);
              const validQuestions = questionDetails.filter(q => q !== null);
              console.log("Fetched saved question details:", validQuestions.length);
              
              // Update questions state with additional saved questions
              setQuestions(prevQuestions => {
                const existingIds = new Set(prevQuestions.map(q => q.id));
                const newQuestions = validQuestions.filter(q => !existingIds.has(q.id));
                return [...prevQuestions, ...newQuestions];
              });
            } catch (error) {
              console.error("Error fetching saved question details:", error);
            }
          }
          
          // Fetch full content for saved articles
          if (savedArticles.length > 0) {
            const articleIds = savedArticles.map(item => item.contentId);
            const articleDetailsPromises = articleIds.map(id => 
              fetch(`/api/articles/${id}`).then(r => r.ok ? r.json() : null)
            );
            
            try {
              const articleDetails = await Promise.all(articleDetailsPromises);
              const validArticles = articleDetails.filter(a => a !== null);
              console.log("Fetched saved article details:", validArticles.length);
              
              // Update articles state with additional saved articles
              setArticles(prevArticles => {
                const existingIds = new Set(prevArticles.map(a => a.id));
                const newArticles = validArticles.filter(a => !existingIds.has(a.id));
                return [...prevArticles, ...newArticles];
              });
            } catch (error) {
              console.error("Error fetching saved article details:", error);
            }
          }
        } else {
          console.warn("Invalid saved items data format:", data);
          setSavedItems([]);
        }
      })
      .catch(err => {
        console.error("Error fetching saved items:", err.message);
        setSavedItems([]);
      });
    }
  };

  // Show loading indicator while auth is being checked
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  // Fallback if user data couldn't be loaded - automatically redirect to auth page
  if (!user) {
    // Store current path for redirection after login
    const currentPath = window.location.pathname;
    sessionStorage.setItem('redirectAfterLogin', currentPath);

    // Navigate to the auth page
    window.location.href = '/auth';
    
    // Show a temporary loading message until redirect happens
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to view this profile. Redirecting to login page...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <Avatar className="h-24 w-24 mb-4">
                  {user.avatar ? (
                    <AvatarImage src={user.avatar} />
                  ) : (
                    <AvatarImage src="" />
                  )}
                  <AvatarFallback className="text-xl">
                    {user.username?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold">{user.fullName || user.username}</h2>
                <p className="text-muted-foreground mb-2">@{user.username}</p>
                
                {/* Role Badge */}
                <Badge variant="outline" className="mb-4">
                  {user.role || "Member"}
                </Badge>
                
                {/* Edit Profile Button - only shown if it's the user's own profile */}
                {isOwnProfile && (
                  <Button asChild variant="outline" className="w-full flex items-center gap-2">
                    <Link to="/settings">
                      <Edit className="h-4 w-4" />
                      Edit Profile
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
            
            <Separator />
            
            <CardContent className="pt-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'Joined recently'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{user.location || 'New York, USA'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-muted-foreground" />
                  <a href={user.website ? `https://${user.website}` : '#'} className="text-primary hover:underline">
                    {user.website || 'example.com/portfolio'}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span>{user.certificates || 'No certificates added'}</span>
                </div>
                
                {isOwnProfile && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-2" 
                    asChild
                  >
                    <Link to="/settings">
                      <Edit className="h-3 w-3 mr-2" />
                      Edit Profile Details
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
          
          {/* Communities Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Communities
              </CardTitle>
              <CardDescription>
                Communities you are a member of
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                {communities.map((community) => (
                  <div key={community.id} className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      {community.imageUrl ? (
                        <AvatarImage src={community.imageUrl} />
                      ) : (
                        <AvatarImage src="" />
                      )}
                      <AvatarFallback>
                        {community.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium">
                        <Link to={`/communities/${community.id}`} className="hover:text-primary">
                          {community.name}
                        </Link>
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {community.memberCount.toLocaleString()} members
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            
            <CardFooter>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/communities">
                  Explore Communities
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        {/* Main Content */}
        <div className="lg:col-span-2">
          <Tabs defaultValue={window.location.search.includes('tab=saved') ? 'saved' : 'contributions'} className="w-full">
            <TabsList className="grid grid-cols-4 mb-6">
              <TabsTrigger value="contributions" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Contributions</span>
              </TabsTrigger>
              <TabsTrigger value="journals" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Journals</span>
              </TabsTrigger>
              <TabsTrigger value="questions" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                <span className="hidden sm:inline">Questions</span>
              </TabsTrigger>
              <TabsTrigger value="saved" className="flex items-center gap-2">
                <Bookmark className="h-4 w-4" />
                <span className="hidden sm:inline">Saved Items</span>
                {savedItems.length > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {savedItems.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            
            {/* Contributions Tab */}
            <TabsContent value="contributions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Articles</CardTitle>
                </CardHeader>
                <CardContent>
                  {articles.length > 0 ? (
                    <div className="space-y-4">
                      {articles.map((article) => (
                        <div key={article.id} className="flex justify-between items-start border-b pb-4 last:border-0 last:pb-0">
                          <div>
                            <h4 className="font-medium">
                              <Link to={`/articles/${article.id}`} className="hover:text-primary">
                                {article.title}
                              </Link>
                            </h4>
                            <div className="flex gap-2 text-sm text-muted-foreground">
                              <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                              <span>·</span>
                              <span>{article.readingTime} read</span>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost" asChild>
                            <Link to={`/articles/${article.id}`}>
                              Read
                            </Link>
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No articles yet</p>
                  )}
                </CardContent>
                {isOwnProfile && (
                  <CardFooter>
                    <Button asChild>
                      <Link to="/articles/create">
                        Write an Article
                      </Link>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
            
            {/* Journals Tab */}
            <TabsContent value="journals" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Journals</CardTitle>
                </CardHeader>
                <CardContent>
                  {journals.length > 0 ? (
                    <div className="space-y-4">
                      {journals.map((journal) => (
                        <div key={journal.id} className="border-b pb-4 last:border-0 last:pb-0">
                          <h4 className="font-medium">
                            <Link to={`/journals/${journal.id}`} className="hover:text-primary">
                              {journal.title}
                            </Link>
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-muted-foreground">
                              {new Date(journal.createdAt).toLocaleDateString()}
                            </span>
                            {journal.tags && journal.tags.length > 0 && (
                              <div className="flex gap-1">
                                {journal.tags.map((tag, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No journals yet</p>
                  )}
                </CardContent>
                {isOwnProfile && (
                  <CardFooter>
                    <Button asChild>
                      <Link to="/journals/create">
                        Create Journal
                      </Link>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
            
            {/* Questions Tab */}
            <TabsContent value="questions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  {questions.length > 0 ? (
                    <div className="space-y-4">
                      {questions.map((question) => (
                        <div key={question.id} className="border-b pb-4 last:border-0 last:pb-0">
                          <h4 className="font-medium">
                            <Link to={`/qa/${question.id}`} className="hover:text-primary">
                              {question.title}
                            </Link>
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span>{new Date(question.createdAt).toLocaleDateString()}</span>
                            <span>·</span>
                            <span>{question.answersCount} answers</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No questions yet</p>
                  )}
                </CardContent>
                {isOwnProfile && (
                  <CardFooter>
                    <Button asChild>
                      <Link to="/qa/ask">
                        Ask a Question
                      </Link>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
            
            {/* Saved Tab */}
            <TabsContent value="saved" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Saved Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {savedItems.length > 0 ? (
                      <>
                        {/* Group saved items by content type */}
                        {Object.entries(
                          savedItems.reduce((acc: Record<string, any[]>, item) => {
                            const contentType = item.contentType;
                            if (!acc[contentType]) {
                              acc[contentType] = [];
                            }
                            acc[contentType].push(item);
                            return acc;
                          }, {})
                        ).map(([contentType, items]) => (
                          <div key={contentType} className="mb-4">
                            <h3 className="text-lg font-medium mb-2">
                              {contentType.charAt(0).toUpperCase() + contentType.slice(1)}s
                            </h3>
                            <div className="space-y-2">
                              {items.map((item) => {
                                let contentItem;
                                let itemLink = '#';
                                
                                switch (contentType) {
                                  case 'article':
                                    itemLink = `/articles/${item.contentId}`;
                                    contentItem = articles.find(a => a.id === item.contentId);
                                    break;
                                  case 'journal':
                                    itemLink = `/journals/${item.contentId}`;
                                    contentItem = journals.find(j => j.id === item.contentId);
                                    break;
                                  case 'question':
                                    itemLink = `/qa/${item.contentId}`;
                                    contentItem = questions.find(q => q.id === item.contentId);
                                    break;
                                  default:
                                    itemLink = `/${contentType}s/${item.contentId}`;
                                }
                                
                                return (
                                  <div key={item.id} className="border-b pb-2 last:border-0 last:pb-0">
                                    <Link to={itemLink} className="font-medium hover:text-primary">
                                      {contentItem ? contentItem.title : `${contentType} #${item.contentId}`}
                                    </Link>
                                    <div className="text-sm text-muted-foreground">
                                      Saved on {new Date(item.createdAt).toLocaleDateString()}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-muted-foreground">No saved items yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;