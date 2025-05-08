import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import gspLogo from "../assets/gsp.png";
import { useLanguage } from "../context/LanguageContext";
import { Employee } from "../types";
import { fetchEmployees, validateEmployeeSkills } from "../config/api";

const Welcome: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseData, setResponseData] = useState<any>(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const employeesData = await fetchEmployees();
      setEmployees(employeesData);
    } catch (err) {
      setError(t('error_loading_employees'));
      console.error('Error loading employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEmployee(e.target.value);
    setError(null);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEmployee || !password) {
      setError(t('please_select_employee'));
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResponseData(null);

      // Önce seçilen çalışanı bul
      const selectedEmp = employees.find(emp => emp.id === selectedEmployee);
      if (!selectedEmp) {
        setError(t('error_validating_credentials'));
        return;
      }

      // API'ye istek at
      const response = await validateEmployeeSkills(selectedEmployee, password);
      console.log('Login response:', response);
      
      // API yanıtını state'e kaydet ve doğrudan göster
      setResponseData(response);
      
    } catch (err: any) {
      console.error('Login error:', err);
      
      // Hata mesajını göster
      if (err instanceof Error) {
        setError(err.message || t('error_validating_credentials'));
      } else {
        setError(t('error_validating_credentials'));
      }
      
      // Hata olsa bile, hata yanıtını göster (debugging amacıyla)
      if (err.response) {
        try {
          setResponseData({ error: true, details: err.response });
        } catch (e) {
          setResponseData({ error: true, message: 'Cannot display error details' });
        }
      } else {
        setResponseData({ error: true, message: err.message || 'Unknown error' });
      }
    } finally {
      setLoading(false);
    }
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

        <form onSubmit={handleSubmit} className="max-w-md mx-auto">
          <div className="mb-4">
            <select
              value={selectedEmployee}
              onChange={handleEmployeeSelect}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={loading}
            >
              <option value="">{t('select_employee')}</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} - {employee.teamName}
                </option>
              ))}
            </select>
          </div>

          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${selectedEmployee ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="mb-4">
              <input
                type="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder={t('enter_password')}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !selectedEmployee || !password}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('loading') : t('login')}
          </button>
        </form>

        {responseData && (
          <div className="mt-8 text-left p-4 bg-gray-200 dark:bg-gray-700 rounded overflow-auto max-h-96">
            <h3 className="text-xl font-bold mb-2">{t('api_response')}:</h3>
            <pre className="whitespace-pre-wrap">
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Welcome; 