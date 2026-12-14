import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ClerkProvider } from "@clerk/clerk-react";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const queryClient = new QueryClient();

const root = createRoot(document.getElementById("root"));

if (!PUBLISHABLE_KEY) {
  root.render(
    <div className="min-h-screen cv-grid-bg flex items-center justify-center p-6 text-[#e6edf7]">
      <div className="cv-surface rounded-2xl max-w-md w-full p-6 space-y-3 border border-[#fb7185]/35">
        <div className="text-xs font-mono uppercase tracking-wider text-[#fb7185]">
          // CONFIGURATION REQUIRED
        </div>
        <h1 className="text-xl font-bold text-white">Missing Clerk Publishable Key</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Add <code className="text-[#10f4a8]">VITE_CLERK_PUBLISHABLE_KEY</code> inside{" "}
          <code className="text-[#38bdf8]">frontend/.env</code> and restart{" "}
          <code className="text-slate-200">npm run dev</code>.
        </p>
      </div>
    </div>
  );
} else {
  root.render(
    <StrictMode>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
            <App />
          </ClerkProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </StrictMode>
  );
}