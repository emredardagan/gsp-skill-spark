import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import gspLogo from "../assets/gsp.png";
import { useLanguage } from "../context/LanguageContext";
import { Team } from "../types";
import { fetchTeams } from "../config/api";

const Welcome: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      setLoading(true);
      setError(null);
      const teamsData = await fetchTeams();
      setTeams(teamsData);
    } catch (err) {
      setError(t('error_loading_teams'));
      console.error('Error loading teams:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    if (!selectedTeam) {
      setError(t('please_select_team'));
      return;
    }
    navigate('/rates', { state: { teamId: selectedTeam } });
  };

  return (
    <div className="text-center">
      <div className="mb-8">
        <img 
          src={gspLogo} 
          alt="Growth Skill ProLogo" 
          className="w-32 h-32 object-contain mx-auto mb-4"
        />
        <h1 className="text-3xl font-bold mb-4">Growth Skill Pro<sup>+</sup></h1>
        <h2 className="text-2xl font-semibold mb-4">{t('welcome_title')}</h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 whitespace-pre-line">
          {t('welcome_message')}
        </p>

        <div className="max-w-md mx-auto">
          <div className="mb-4">
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={loading}
            >
              <option value="">{t('select_team')}</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          <button
            onClick={handleStart}
            disabled={loading || !selectedTeam}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('loading') : t('start')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome; 