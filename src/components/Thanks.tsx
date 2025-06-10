import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Link, useNavigate } from 'react-router-dom';
import { Skill } from '../types';
import { clearUserData } from '../config/api';
// Import all score images
import score0 from '../assets/0.jpg';
import score1 from '../assets/1.jpg';
import score2 from '../assets/2.jpg';
import score3 from '../assets/3.jpg';
import score4 from '../assets/4.jpg';
import score5 from '../assets/5.jpg';
import score6 from '../assets/6.jpg';
import score7 from '../assets/7.jpg';
import score8 from '../assets/8.jpg';
import score9 from '../assets/9.jpg';

const Thanks: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [averageScore, setAverageScore] = useState<number>(0);
  const [roundedScore, setRoundedScore] = useState<number>(0);

  // Map of score images with proper typing
  const scoreImages: Record<number, string> = {
    0: score0,
    1: score1,
    2: score2,
    3: score3,
    4: score4,
    5: score5,
    6: score6,
    7: score7,
    8: score8,
    9: score9
  };

  // Get score descriptions based on language
  const getScoreDescription = (score: number): string => {
    if (language === 'en') {
      switch (score) {
        case 0: return 'Not Rated';
        case 1: return 'Novice';
        case 2: return 'Beginner';
        case 3: return 'Intermediate';
        case 4: return 'Proficient';
        case 5: return 'Skilled';
        case 6: return 'Good';
        case 7: return 'Strong';
        case 8: return 'Very Strong';
        case 9: return 'Excellent';
        default: return 'Not Rated';
      }
    } else {
      switch (score) {
        case 0: return 'Değerlendirilmedi';
        case 1: return 'Acemi';
        case 2: return 'Başlangıç';
        case 3: return 'Orta Seviye';
        case 4: return 'Yeterli';
        case 5: return 'Yetenekli';
        case 6: return 'İyi';
        case 7: return 'Güçlü';
        case 8: return 'Çok Güçlü';
        case 9: return 'Mükemmel';
        default: return 'Değerlendirilmedi';
      }
    }
  };

  useEffect(() => {
    // Get skills from localStorage
    const storedSkills = localStorage.getItem('employeeSkills');
    
    if (storedSkills) {
      try {
        const parsedSkills = JSON.parse(storedSkills) as Skill[];
        
        // Filter skills that have been rated
        const ratedSkills = parsedSkills.filter(skill => skill.score !== undefined);
        
        if (ratedSkills.length > 0) {
          // Calculate average score
          const totalScore = ratedSkills.reduce((sum, skill) => sum + (skill.score || 0), 0);
          const avg = totalScore / ratedSkills.length;
          
          // Round to nearest integer for image selection
          const rounded = Math.round(avg);
          
          setAverageScore(avg);
          setRoundedScore(rounded);
        }
      } catch (error) {
        console.error('Error parsing skills:', error);
      }
    }
  }, []);

  return (
    <div className="text-center py-6">
      <h1 className="text-3xl font-bold mb-4">{t('thanks_title') || 'Thank You!'}</h1>
      <p className="text-xl mb-6">{t('thanks_message') || 'Your skill ratings have been successfully submitted.'}</p>
      
      <div className="flex flex-col items-center mb-8">
        <div className="mb-4">
          <img 
            src={scoreImages[roundedScore]} 
            alt={`Score level ${roundedScore}`}
            className="w-64 h-64 object-cover rounded-lg shadow-lg"
          />
        </div>
        
        <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-md">
          <p className="text-lg mb-2">
            {t('average_skill_score')}
          </p>
          <div className="flex items-center justify-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold bg-blue-500 text-white`}>
              {averageScore.toFixed(1)}
            </div>
            <span className="text-lg font-medium">
              {getScoreDescription(roundedScore)}
            </span>
          </div>
        </div>
      </div>
      
      <button 
        onClick={() => {
          clearUserData();
          navigate('/');
        }}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        {t('back_to_home') || 'Back to Home'}
      </button>
    </div>
  );
};

export default Thanks; 