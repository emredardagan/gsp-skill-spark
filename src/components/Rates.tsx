import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Employee } from "../types";

const Rates: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { skills } = location.state ?? {};
  const [employee, setEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    const storedEmployee = localStorage.getItem('currentEmployee');
    if (storedEmployee) {
      setEmployee(JSON.parse(storedEmployee));
    }
  }, []);

  useEffect(() => {
    if (!employee || !skills) {
      navigate('/');
    }
  }, [employee, skills, navigate]);

  if (!employee || !skills) {
    return null;
  }

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold mb-4">{t('rates_page')}</h2>
      <div className="mb-6">
        <p className="text-lg text-gray-600 dark:text-gray-400">
          {t('selected_team')}: {employee.teamName}
        </p>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          {t('employee_name')}: {employee.name}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill: { id: string; name: string; score: number }) => (
          <div key={skill.id} className="p-4 bg-white dark:bg-gray-800 rounded shadow">
            <h3 className="font-semibold mb-2">{skill.name}</h3>
            <p className="text-blue-600 dark:text-blue-400">Score: {skill.score}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Rates; 