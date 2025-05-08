import React from "react";
import { useLanguage } from "../context/LanguageContext";

const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    const newLanguage = language === "en" ? "tr" : "en";
    setLanguage(newLanguage);
  };

  return (
    <div className="fixed top-10 right-24 z-50">
      <button
        onClick={toggleLanguage}
        className="text-sm px-3 py-1.5 rounded bg-white dark:bg-gray-800 text-gray-800 dark:text-white shadow transition"
        aria-label="Toggle Language"
      >
        {language.toUpperCase()}
      </button>
    </div>
  );
};

export default LanguageToggle; 