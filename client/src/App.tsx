import { Routes, Route, Navigate } from "react-router-dom";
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
import UserProfile from "./pages/Profile/UserProfile";
import { useParams } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";

// Route parameter wrappers
const JournalDetailWrapper = () => {
  const { id } = useParams();
  return (
    <ErrorBoundary>
      <JournalDetail id={id || "1"} />
    </ErrorBoundary>
  );
};

const QuestionDetailWrapper = () => {
  const { id } = useParams();
  return (
    <ErrorBoundary>
      <QuestionDetail id={id || "1"} />
    </ErrorBoundary>
  );
};

const ArticleDetailWrapper = () => {
  const { id } = useParams();
  return (
    <ErrorBoundary>
      <ArticleDetail id={id || "1"} />
    </ErrorBoundary>
  );
};

const CommunityDetailWrapper = () => {
  const { id } = useParams();
  return (
    <ErrorBoundary>
      <CommunityDetail id={id || "1"} />
    </ErrorBoundary>
  );
};

const ResourceDetailWrapper = () => {
  const { id } = useParams();
  return (
    <ErrorBoundary>
      <ResourceDetail id={id || "1"} />
    </ErrorBoundary>
  );
};

const UserProfileWrapper = () => {
  const { username } = useParams();
  return (
    <ErrorBoundary>
      <UserProfile username={username || ""} />
    </ErrorBoundary>
  );
};
import { useAuth } from "./context/MockAuthContext";

// Protected route wrapper
const ProtectedRoute = ({ component: Component, ...rest }: { component: React.FC<any>, [x: string]: any }) => {
  try {
    const { isAuthenticated } = useAuth();
    
    // Using a component-based navigation rather than imperative navigate
    if (!isAuthenticated) {
      // This will render the redirect component instead of using the hook
      return <Navigate to="/login" replace />;
    }
    
    return <Component {...rest} />;
  } catch (error) {
    console.error("Auth provider not available:", error);
    return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <>
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Main routes with layout */}
        <Route path="/" element={
          <MainLayout>
            <Home />
          </MainLayout>
        } />
        
        {/* Journal routes */}
        <Route path="/journals" element={
          <MainLayout>
            <JournalList />
          </MainLayout>
        } />
        <Route path="/journals/create" element={
          <MainLayout>
            <ProtectedRoute component={CreateJournal} />
          </MainLayout>
        } />
        <Route path="/journals/:id" element={
          <MainLayout>
            <JournalDetailWrapper />
          </MainLayout>
        } />
        
        {/* QA routes */}
        <Route path="/qa" element={
          <MainLayout>
            <QuestionList />
          </MainLayout>
        } />
        <Route path="/qa/ask" element={
          <MainLayout>
            <ProtectedRoute component={AskQuestion} />
          </MainLayout>
        } />
        <Route path="/qa/:id" element={
          <MainLayout>
            <QuestionDetailWrapper />
          </MainLayout>
        } />
        
        {/* Article routes */}
        <Route path="/articles" element={
          <MainLayout>
            <ArticleList />
          </MainLayout>
        } />
        <Route path="/articles/create" element={
          <MainLayout>
            <ProtectedRoute component={CreateArticle} />
          </MainLayout>
        } />
        <Route path="/articles/:id" element={
          <MainLayout>
            <ArticleDetailWrapper />
          </MainLayout>
        } />
        
        {/* Community routes */}
        <Route path="/communities" element={
          <MainLayout>
            <CommunityList />
          </MainLayout>
        } />
        <Route path="/communities/create" element={
          <MainLayout>
            <ProtectedRoute component={CreateCommunity} />
          </MainLayout>
        } />
        <Route path="/communities/:id" element={
          <MainLayout>
            <CommunityDetailWrapper />
          </MainLayout>
        } />
        
        {/* Resource routes */}
        <Route path="/resources" element={
          <MainLayout>
            <ResourceList />
          </MainLayout>
        } />
        <Route path="/resources/add" element={
          <MainLayout>
            <ProtectedRoute component={CreateResource} />
          </MainLayout>
        } />
        <Route path="/resources/:id" element={
          <MainLayout>
            <ResourceDetailWrapper />
          </MainLayout>
        } />
        
        {/* Profile routes */}
        <Route path="/profile/:username" element={
          <MainLayout>
            <UserProfileWrapper />
          </MainLayout>
        } />
        
        {/* Fallback to 404 */}
        <Route path="*" element={
          <MainLayout>
            <NotFound />
          </MainLayout>
        } />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
