import { Switch, Route, useRoute } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import AuthPage from "./pages/auth-page";
import ConfirmEmailPage from "./pages/ConfirmEmailPage";
import EmailVerificationWaiting from "./pages/EmailVerificationWaiting";
import JournalList from "./pages/Journal/JournalList";
import CreateJournal from "./pages/Journal/CreateJournal";
import JournalDetail from "./pages/Journal/JournalDetail";
import JournalAnalysis from "./pages/Journal/JournalAnalysis";
import QuestionList from "./pages/QA/QuestionList";
import AskQuestion from "./pages/QA/AskQuestion";
import QuestionDetail from "./pages/QA/QuestionDetail";
import ArticleList from "./pages/Articles/ArticleList";
import ArticleDetail from "./pages/Articles/ArticleDetail";
import CreateArticle from "./pages/Articles/CreateArticle";

import ResourceList from "./pages/Resources/ResourceList";
import ResourceDetail from "./pages/Resources/ResourceDetail";
import PsychTestList from "./pages/PsychTests/PsychTestList";
import PsychTestDetail from "./pages/PsychTests/PsychTestDetail";
import PsychTestResults from "./pages/PsychTests/PsychTestResults";
import UserTestResults from "./pages/PsychTests/UserTestResults";
import PsychTestAdmin from "./pages/PsychTests/PsychTestAdmin";
import AIClinic from "./pages/AIClinic/AIClinic";
import ProfilePage from "./pages/Profile/ProfilePage";
import SettingsPage from "./pages/Profile/SettingsPage";
import ErrorBoundary from "./components/ErrorBoundary";
import { ProtectedRoute } from "./lib/protected-route";
import { useAuth } from "./hooks/use-auth";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";

// Route parameter wrappers
function VerificationWaitingWrapper() {
  // Use React's useState to avoid directly using sessionStorage at render time
  const email = typeof window !== 'undefined' ? sessionStorage.getItem('registrationEmail') || '' : '';
  const username = typeof window !== 'undefined' ? sessionStorage.getItem('registrationUsername') || '' : '';
  
  return <EmailVerificationWaiting email={email} username={username} />;
}

const JournalDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/journals/:id");
  const id = params?.id || "1";
  return (
    <ErrorBoundary>
      <JournalDetail id={id} />
    </ErrorBoundary>
  );
};

const JournalAnalysisWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/journals/:id/analyze");
  
  const Component = () => <JournalAnalysis />;
  
  return (
    <ErrorBoundary>
      <ProtectedRoute path="/journals/:id/analyze" component={Component} />
    </ErrorBoundary>
  );
};

const QuestionDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/qa/:id");
  const id = params?.id || "1";
  
  const Component = () => <QuestionDetail id={id} />;
  
  return (
    <ErrorBoundary>
      <ProtectedRoute path="/qa/:id" component={Component} />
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



const ResourceDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/resources/:id");
  return (
    <ErrorBoundary>
      <ResourceDetail />
    </ErrorBoundary>
  );
};

const UserProfileWrapper = () => {
  const [, params] = useRoute<{ username: string }>("/profile/:username");
  // Profile page has its own authentication check built-in
  // We don't wrap it in ProtectedRoute to avoid context issues
  return (
    <ErrorBoundary>
      <ProfilePage />
    </ErrorBoundary>
  );
};

const PsychTestDetailWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/psychology-tests/:id");
  return (
    <ErrorBoundary>
      <PsychTestDetail />
    </ErrorBoundary>
  );
};

const PsychTestResultsWrapper = () => {
  const [, params] = useRoute<{ id: string }>("/psychology-test-results/:id");
  
  const Component = () => <PsychTestResults />;
  
  return (
    <ErrorBoundary>
      <ProtectedRoute path="/psychology-test-results/:id" component={Component} />
    </ErrorBoundary>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <>
          <Switch>
            {/* Auth routes with special wrapper */}
            <Route path="/auth">
              <ErrorBoundary fallback={<div className="p-8">Authentication service is not available. Please try again later.</div>}>
                <AuthPage />
              </ErrorBoundary>
            </Route>
            
            {/* Email confirmation route */}
            <Route path="/confirm-email">
              <ErrorBoundary fallback={<div className="p-8">Email verification service is not available. Please try again later.</div>}>
                <ConfirmEmailPage />
              </ErrorBoundary>
            </Route>
            
            {/* Email verification waiting page */}
            <Route path="/email-verification-waiting">
              <ErrorBoundary fallback={<div className="p-8">Email verification waiting service is not available. Please try again later.</div>}>
                <VerificationWaitingWrapper />
              </ErrorBoundary>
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
                <ProtectedRoute path="/journals/create" component={CreateJournal} />
              </MainLayout>
            </Route>
            <Route path="/journals/:id/analyze">
              <MainLayout>
                <JournalAnalysisWrapper />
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
                <ProtectedRoute path="/qa/ask" component={AskQuestion} />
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
                <ProtectedRoute path="/articles/create" component={CreateArticle} />
              </MainLayout>
            </Route>
            <Route path="/articles/:id">
              <MainLayout>
                <ArticleDetailWrapper />
              </MainLayout>
            </Route>
            

            
            {/* Resource routes */}
            <Route path="/resources">
              <MainLayout>
                <ResourceList />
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
            
            {/* Psychology Tests routes */}
            <Route path="/psychology-tests">
              <MainLayout>
                <PsychTestList />
              </MainLayout>
            </Route>
            <Route path="/psychology-tests/admin">
              <MainLayout>
                <ProtectedRoute path="/psychology-tests/admin" component={PsychTestAdmin} />
              </MainLayout>
            </Route>
            <Route path="/psychology-tests/:id">
              <MainLayout>
                <PsychTestDetailWrapper />
              </MainLayout>
            </Route>
            <Route path="/psychology-test-results/:id">
              <MainLayout>
                <PsychTestResultsWrapper />
              </MainLayout>
            </Route>
            <Route path="/user/psychology-test-results">
              <MainLayout>
                <ProtectedRoute path="/user/psychology-test-results" component={UserTestResults} />
              </MainLayout>
            </Route>
            
            {/* AI Clinic route */}
            <Route path="/ai-clinic">
              <MainLayout>
                <ProtectedRoute path="/ai-clinic" component={() => <AIClinic />} />
              </MainLayout>
            </Route>
            
            {/* Settings route */}
            <Route path="/settings">
              <MainLayout>
                <ProtectedRoute path="/settings" component={SettingsPage} />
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
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
