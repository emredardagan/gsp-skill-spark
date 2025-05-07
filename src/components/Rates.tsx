import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const Rates: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const teamId = location.state?.teamId;

  if (!teamId) {
    navigate('/');
    return null;
  }

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold mb-4">{t('rates_page')}</h2>
      <p className="text-lg text-gray-600 dark:text-gray-400">
        {t('selected_team')}: {teamId}
      </p>
    </div>
  );
};

export default Rates; 