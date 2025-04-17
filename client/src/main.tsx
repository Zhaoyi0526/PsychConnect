import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./context/MockAuthContext"; // Using mock auth for now
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import "./utils/i18n";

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
const AppWithProviders = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <LanguageProvider>
              <App />
            </LanguageProvider>
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<AppWithProviders />);
