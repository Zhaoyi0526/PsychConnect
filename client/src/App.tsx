import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import JournalList from "./pages/Journal/JournalList";
import CreateJournal from "./pages/Journal/CreateJournal";
import JournalDetail from "./pages/Journal/JournalDetail";
import QuestionList from "./pages/QA/QuestionList";
import AskQuestion from "./pages/QA/AskQuestion";
import QuestionDetail from "./pages/QA/QuestionDetail";
import ArticleList from "./pages/Articles/ArticleList";
import ArticleDetail from "./pages/Articles/ArticleDetail";
import CreateArticle from "./pages/Articles/CreateArticle";
import CommunityList from "./pages/Community/CommunityList";
import CommunityDetail from "./pages/Community/CommunityDetail";
import ResourceList from "./pages/Resources/ResourceList";
import ResourceDetail from "./pages/Resources/ResourceDetail";
import UserProfile from "./pages/Profile/UserProfile";
import { useAuth } from "./context/AuthContext";

import { useLocation } from "wouter";

// Protected route wrapper
const ProtectedRoute = ({ component: Component, ...rest }: { component: React.FC<any>, [x: string]: any }) => {
  try {
    const { isAuthenticated } = useAuth();
    const [, setLocation] = useLocation();
    
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      setLocation("/login");
      return null;
    }
    
    return <Component {...rest} />;
  } catch (error) {
    console.error("Auth provider not available:", error);
    return null;
  }
};

function App() {
  return (
    <>
      <Switch>
        {/* Auth routes */}
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        
        {/* Main routes with layout */}
        <Route path="/">
          <MainLayout>
            <Home />
          </MainLayout>
        </Route>
        
        {/* Journal routes */}
        <Route path="/journals">
          <MainLayout>
            <JournalList />
          </MainLayout>
        </Route>
        <Route path="/journals/create">
          <MainLayout>
            <ProtectedRoute component={CreateJournal} />
          </MainLayout>
        </Route>
        <Route path="/journals/:id">
          {(params) => (
            <MainLayout>
              <JournalDetail id={params.id} />
            </MainLayout>
          )}
        </Route>
        
        {/* QA routes */}
        <Route path="/qa">
          <MainLayout>
            <QuestionList />
          </MainLayout>
        </Route>
        <Route path="/qa/ask">
          <MainLayout>
            <ProtectedRoute component={AskQuestion} />
          </MainLayout>
        </Route>
        <Route path="/qa/:id">
          {(params) => (
            <MainLayout>
              <QuestionDetail id={params.id} />
            </MainLayout>
          )}
        </Route>
        
        {/* Article routes */}
        <Route path="/articles">
          <MainLayout>
            <ArticleList />
          </MainLayout>
        </Route>
        <Route path="/articles/create">
          <MainLayout>
            <ProtectedRoute component={CreateArticle} />
          </MainLayout>
        </Route>
        <Route path="/articles/:id">
          {(params) => (
            <MainLayout>
              <ArticleDetail id={params.id} />
            </MainLayout>
          )}
        </Route>
        
        {/* Community routes */}
        <Route path="/communities">
          <MainLayout>
            <CommunityList />
          </MainLayout>
        </Route>
        <Route path="/communities/:id">
          {(params) => (
            <MainLayout>
              <CommunityDetail id={params.id} />
            </MainLayout>
          )}
        </Route>
        
        {/* Resource routes */}
        <Route path="/resources">
          <MainLayout>
            <ResourceList />
          </MainLayout>
        </Route>
        <Route path="/resources/:id">
          {(params) => (
            <MainLayout>
              <ResourceDetail id={params.id} />
            </MainLayout>
          )}
        </Route>
        
        {/* Profile routes */}
        <Route path="/profile/:username">
          {(params) => (
            <MainLayout>
              <UserProfile username={params.username} />
            </MainLayout>
          )}
        </Route>
        
        {/* Fallback to 404 */}
        <Route>
          <MainLayout>
            <NotFound />
          </MainLayout>
        </Route>
      </Switch>
      <Toaster />
    </>
  );
}

export default App;
