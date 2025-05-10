import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Skill, GroupedSkills, ScoreDescription } from '../types';

const Rating: React.FC = () => {
  const { t, language } = useLanguage();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [groupedSkills, setGroupedSkills] = useState<GroupedSkills>({});
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Score descriptions with colors - Türkçe
  const scoreDescriptions: ScoreDescription[] = [
    { score: 0, description: 'Değerlendirilmedi', color: 'bg-gray-200' },
    { score: 1, description: 'Acemi', color: 'bg-red-200' },
    { score: 2, description: 'Başlangıç', color: 'bg-red-300' },
    { score: 3, description: 'Orta Seviye', color: 'bg-orange-200' },
    { score: 4, description: 'Yeterli', color: 'bg-orange-300' },
    { score: 5, description: 'Yetenekli', color: 'bg-yellow-200' },
    { score: 6, description: 'İyi', color: 'bg-yellow-300' },
    { score: 7, description: 'Güçlü', color: 'bg-green-200' },
    { score: 8, description: 'Çok Güçlü', color: 'bg-green-300' },
    { score: 9, description: 'Mükemmel', color: 'bg-green-400' }
  ];

  // Score descriptions with colors - English
  const englishScoreDescriptions: ScoreDescription[] = [
    { score: 0, description: 'Not Rated', color: 'bg-gray-200' },
    { score: 1, description: 'Novice', color: 'bg-red-200' },
    { score: 2, description: 'Beginner', color: 'bg-red-300' },
    { score: 3, description: 'Intermediate', color: 'bg-orange-200' },
    { score: 4, description: 'Proficient', color: 'bg-orange-300' },
    { score: 5, description: 'Skilled', color: 'bg-yellow-200' },
    { score: 6, description: 'Good', color: 'bg-yellow-300' },
    { score: 7, description: 'Strong', color: 'bg-green-200' },
    { score: 8, description: 'Very Strong', color: 'bg-green-300' },
    { score: 9, description: 'Excellent', color: 'bg-green-400' }
  ];

  // Load skills from localStorage
  useEffect(() => {
    setLoading(true);
    const storedSkills = localStorage.getItem('employeeSkills');
    
    if (storedSkills) {
      try {
        const parsedSkills = JSON.parse(storedSkills) as Skill[];
        setSkills(parsedSkills);
        
        // Istenen kod yapısıyla grupları ayır - groupName'e göre gruplama
        const groupedData = parsedSkills.reduce((acc, item) => {
          const groupName = item.groupName;
          if (!acc[groupName]) {
            acc[groupName] = [];
          }
          acc[groupName].push(item);
          return acc;
        }, {} as GroupedSkills);
        
        setGroupedSkills(groupedData);
      } catch (error) {
        // Hata mesajı silindi
      }
    }
    setLoading(false);
  }, []);

  // Update skill rating
  const handleRateSkill = (skill: Skill, score: number) => {
    const updatedSkills = skills.map(s => {
      if (s.id === skill.id) {
        return { ...s, score };
      }
      return s;
    });
    
    setSkills(updatedSkills);
    
    // Update localStorage
    localStorage.setItem('employeeSkills', JSON.stringify(updatedSkills));
    
    // Istenen kod yapısıyla grupları güncelle
    const groupedData = updatedSkills.reduce((acc, item) => {
      const groupName = item.groupName;
      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(item);
      return acc;
    }, {} as GroupedSkills);
    
    setGroupedSkills(groupedData);
  };

  const getDescription = (score: number): ScoreDescription => {
    const descriptions = language === 'en' ? englishScoreDescriptions : scoreDescriptions;
    return descriptions[score] || descriptions[0];
  };

  const getScoreDescriptions = () => {
    return language === 'en' ? englishScoreDescriptions : scoreDescriptions;
  };

  if (loading) {
    return <div className="text-center py-10">{t('rating_loading')}</div>;
  }

  if (!skills.length) {
    return (
      <div className="text-center py-10">
        <p>{t('rating_no_data')}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6 text-center">
        {t('rating_title')}
      </h1>
      
      <div className="flex flex-col space-y-6">
        {Object.entries(groupedSkills).map(([groupName, groupSkills]) => (
          <div key={groupName} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2 dark:border-gray-700">
              {groupName}
            </h2>
            
            <div className="space-y-6">
              {groupSkills.map(skill => (
                <div key={skill.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-lg">{skill.name}</h3>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        skill.score !== undefined ? getDescription(skill.score).color : 'bg-gray-200'
                      }`}>
                        {skill.score !== undefined ? skill.score : '-'}
                      </div>
                      
                      <select 
                        value={skill.score !== undefined ? skill.score : ''} 
                        onChange={(e) => handleRateSkill(skill, Number(e.target.value))}
                        className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- {language === 'en' ? 'Select rating' : 'Derecelendirme seç'} --</option>
                        {getScoreDescriptions().map((desc) => (
                          <option key={desc.score} value={desc.score}>
                            {desc.score}: {desc.description}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <button 
          onClick={() => window.location.href = '/'}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          {t('back_to_home')}
        </button>
      </div>
    </div>
  );
};

export default Rating; 