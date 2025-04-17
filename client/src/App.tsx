import { Switch, Route, useLocation, useRoute } from "wouter";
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
import CreateCommunity from "./pages/Community/CreateCommunity";
import ResourceList from "./pages/Resources/ResourceList";
import ResourceDetail from "./pages/Resources/ResourceDetail";
import CreateResource from "./pages/Resources/CreateResource";
import ProfilePage from "./pages/Profile/ProfilePage";
import SettingsPage from "./pages/Profile/SettingsPage";
import ErrorBoundary from "./components/ErrorBoundary";

// Route parameter wrappers
const JournalDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/journals/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <JournalDetail id={id} />
    </ErrorBoundary>
  );
};

const QuestionDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/qa/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <QuestionDetail id={id} />
    </ErrorBoundary>
  );
};

const ArticleDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/articles/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <ArticleDetail id={id} />
    </ErrorBoundary>
  );
};

const CommunityDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/communities/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <CommunityDetail id={id} />
    </ErrorBoundary>
  );
};

const ResourceDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/resources/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <ResourceDetail id={id} />
    </ErrorBoundary>
  );
};

const UserProfileWrapper = () => {
  const [, params] = useRoute<{ username: string }>("/profile/:username");
  return (
    <ErrorBoundary>
      <ProfilePage />
    </ErrorBoundary>
  );
};
import { useAuth } from "./context/MockAuthContext";

// Protected route wrapper
const ProtectedRoute = ({ component: Component, ...rest }: { component: React.FC<any>, [x: string]: any }) => {
  // Check for authentication directly from localStorage
  const isAuthenticated = !!localStorage.getItem('mockUser');
  const [, setLocation] = useLocation();
  
  // Debug: Log the authentication state
  console.log("ProtectedRoute - Auth State:", { isAuthenticated });
  
  // If authenticated, show the protected component
  if (isAuthenticated) {
    return <Component {...rest} />;
  }
  
  // If not authenticated, redirect to login
  // Using a side effect to redirect
  setLocation("/login");
  return null;
};

function App() {
  return (
    <>
      <Switch>
        {/* Auth routes */}
        <Route path="/login">
          <Login />
        </Route>
        <Route path="/register">
          <Register />
        </Route>
        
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
          <MainLayout>
            <JournalDetailWrapper />
          </MainLayout>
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
          <MainLayout>
            <QuestionDetailWrapper />
          </MainLayout>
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
          <MainLayout>
            <ArticleDetailWrapper />
          </MainLayout>
        </Route>
        
        {/* Community routes */}
        <Route path="/communities">
          <MainLayout>
            <CommunityList />
          </MainLayout>
        </Route>
        <Route path="/communities/create">
          <MainLayout>
            <ProtectedRoute component={CreateCommunity} />
          </MainLayout>
        </Route>
        <Route path="/communities/:id">
          <MainLayout>
            <CommunityDetailWrapper />
          </MainLayout>
        </Route>
        
        {/* Resource routes */}
        <Route path="/resources">
          <MainLayout>
            <ResourceList />
          </MainLayout>
        </Route>
        <Route path="/resources/add">
          <MainLayout>
            <ProtectedRoute component={CreateResource} />
          </MainLayout>
        </Route>
        <Route path="/resources/:id">
          <MainLayout>
            <ResourceDetailWrapper />
          </MainLayout>
        </Route>
        
        {/* Profile routes */}
        <Route path="/profile/:username">
          <MainLayout>
            <UserProfileWrapper />
          </MainLayout>
        </Route>
        
        {/* Settings route */}
        <Route path="/settings">
          <MainLayout>
            <ProtectedRoute component={SettingsPage} />
          </MainLayout>
        </Route>
        
        {/* Fallback to 404 */}
        <Route path="*">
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
