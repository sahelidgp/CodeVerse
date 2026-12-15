import { useUser } from "@clerk/clerk-react";
import { Navigate, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";

import { Toaster } from "react-hot-toast";
import DashboardPage from "./pages/DashboardPage";
import ProblemPage from "./pages/ProblemPage";
import ProblemsPage from "./pages/ProblemsPage";
import SessionPage from "./pages/SessionPage";
import CompilerPage from "./pages/CompilerPage";
 
function App() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen cv-grid-bg flex flex-col items-center justify-center gap-3 text-slate-300">
        <div className="size-8 rounded-full border-2 border-[#10f4a8]/30 border-t-[#10f4a8] animate-spin" />
        <p className="text-xs font-mono tracking-wider text-slate-400">
          INITIALIZING CODEVERSE AUTH...
        </p>
      </div>
    );
  }

  return (
    <>
      <Routes>
        {/* <Route path="/" element={ <HomePage />} /> */}

        <Route path="/" element={!isSignedIn ? <HomePage /> : <Navigate to={"/dashboard"} />} /> 
        <Route path="/dashboard" element={isSignedIn ? <DashboardPage /> : <Navigate to={"/"} />} /> 

         <Route path="/problems" element={isSignedIn ? <ProblemsPage /> : <Navigate to={"/"} />} />
         
        <Route path="/problem/:id" element={isSignedIn ? <ProblemPage /> : <Navigate to={"/"} />} />
        <Route path="/compiler" element={isSignedIn ? <CompilerPage /> : <Navigate to={"/"} />} />
        <Route path="/session/:id" element={isSignedIn ? <SessionPage /> : <Navigate to={"/"} />} /> 
      </Routes>

      <Toaster
        toastOptions={{
          duration: 3000,
          style: {
            background: "#0d111a",
            color: "#e6edf7",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            fontFamily: "Space Grotesk, sans-serif",
          },
        }}
      />
    </>
  );
}

export default App;