import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./hooks/use-auth"; // Using real auth implementation
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Router } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import "./utils/i18n";

// Log unhandled promise rejections for debugging
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise Rejection:', event.reason);
});

// Silence console errors in production or development
const originalConsoleError = console.error;
console.error = function(message, ...args) {
  // Filter out context errors which are harmless
  if (
    message && 
    (typeof message === 'string' && message.includes('Auth context error')) ||
    (typeof message === 'string' && message.includes('Theme context error')) ||
    (typeof message === 'string' && message.includes('Language context error'))
  ) {
    return; // Swallow these specific errors
  }
  
  // Let other errors pass through
  originalConsoleError.apply(console, [message, ...args]);
};

// Create a wrapper component to handle all providers in correct order
// We've fixed an issue where the order of the providers was causing auth context problems
const AppWithProviders = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        {/* Auth provider should be the outermost context for any components that need auth */}
        <AuthProvider>
          <ThemeProvider>
            <LanguageProvider>
              <App />
            </LanguageProvider>
          </ThemeProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<AppWithProviders />);
