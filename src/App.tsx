import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ThemeToggle from "./components/themeToggle";
import LanguageToggle from "./components/LanguageToggle";
import Welcome from "./components/Welcome";
import Rates from "./components/Rates";
import Rating from "./components/Rating";
import Thanks from "./components/Thanks";
import gspLogo from "./assets/gsp.png";

const AppContent: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white px-4">
      <ThemeToggle />
      <LanguageToggle />
      <div className="max-w-4xl mx-auto py-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded shadow">
          <div className="flex items-center mb-6">
            <img 
              src={gspLogo} 
              alt="Growth Skill ProLogo" 
              className="w-16 h-16 object-contain mr-4"
            />
            <div>
              <h1 className="text-2xl font-bold">GSP<sup>+</sup> Skill Spark</h1>
            </div>
          </div>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/rates" element={<Rates />} />
            <Route path="/rating" element={<Rating />} />
            <Route path="/thanks" element={<Thanks />} />
            <Route path="*" element={<Welcome />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <AppContent />
    </Router>
  );
};

export default App;
