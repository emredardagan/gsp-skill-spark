import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ScoreDescription } from '../types';
import { clearUserData } from '../config/api';

const Rates: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  // Score descriptions with colors
  const scoreDescriptions: ScoreDescription[] = [
    { score: 0, description: 'Hiç bilgi sahibi değilim', color: 'bg-gray-200' },
    { score: 1, description: 'Çok temel bilgi', color: 'bg-red-200' },
    { score: 2, description: 'Temel seviye', color: 'bg-red-300' },
    { score: 3, description: 'Başlangıç seviyesi', color: 'bg-orange-200' },
    { score: 4, description: 'Orta-alt seviye', color: 'bg-orange-300' },
    { score: 5, description: 'Orta seviye', color: 'bg-yellow-200' },
    { score: 6, description: 'Orta-üst seviye', color: 'bg-yellow-300' },
    { score: 7, description: 'İyi seviye', color: 'bg-green-200' },
    { score: 8, description: 'Çok iyi seviye', color: 'bg-green-300' },
    { score: 9, description: 'Uzman seviye', color: 'bg-green-400' }
  ];

  const englishScoreDescriptions: ScoreDescription[] = [
    { score: 0, description: 'No knowledge', color: 'bg-gray-200' },
    { score: 1, description: 'Very basic knowledge', color: 'bg-red-200' },
    { score: 2, description: 'Basic level', color: 'bg-red-300' },
    { score: 3, description: 'Beginner level', color: 'bg-orange-200' },
    { score: 4, description: 'Lower-intermediate', color: 'bg-orange-300' },
    { score: 5, description: 'Intermediate level', color: 'bg-yellow-200' },
    { score: 6, description: 'Upper-intermediate', color: 'bg-yellow-300' },
    { score: 7, description: 'Good level', color: 'bg-green-200' },
    { score: 8, description: 'Very good level', color: 'bg-green-300' },
    { score: 9, description: 'Expert level', color: 'bg-green-400' }
  ];

  const descriptions = language === 'en' ? englishScoreDescriptions : scoreDescriptions;

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6 text-center">
        {t('rate_scale_title')}
      </h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 max-w-2xl mx-auto">
        <div className="space-y-4">
          {descriptions.map((desc) => (
            <div 
              key={desc.score} 
              className="flex items-center p-3 rounded transition"
            >
              <div className={`${desc.color} w-10 h-10 rounded-full flex justify-center items-center mr-4 font-bold`}>
                {desc.score}
              </div>
              <span className="font-medium">{desc.description}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-8 flex justify-center">
          <button 
            onClick={() => {
              clearUserData();
              navigate('/');
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            {t('back_to_home')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Rates; 