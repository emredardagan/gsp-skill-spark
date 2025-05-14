import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gspLogo from "../assets/gsp.png";
import { useLanguage } from "../context/LanguageContext";
import { Employee, Team } from "../types";
import { validateEmployeeSkills, fetchTeams, fetchTeamEmployees } from "../config/api";

// Debug: Bileşenin dışında, global scope'ta bir console.log

const Welcome: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiCallMade = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!apiCallMade.current) {
      loadTeams();
      apiCallMade.current = true;
    }
  }, []);

  // Form event listener ekle
  useEffect(() => {
    if (formRef.current) {
      const form = formRef.current;
      
      const handleFormSubmit = (e: Event) => {
        // Burada herhangi bir işlem yapmamıza gerek yok, sadece izliyoruz
      };
      
      form.addEventListener('submit', handleFormSubmit);
      
      return () => {
        form.removeEventListener('submit', handleFormSubmit);
      };
    }
  }, [formRef.current]);

  const loadTeams = async () => {
    try {
      setLoading(true);
      setError(null);
      const teamsData = await fetchTeams();
      setTeams(teamsData);
    } catch (err) {
      setError(t('error_loading_teams'));
    } finally {
      setLoading(false);
    }
  };

  const loadTeamEmployees = async (teamId: number) => {
    try {
      setLoading(true);
      setError(null);
      const employeesData = await fetchTeamEmployees(teamId);
      setEmployees(employeesData);
    } catch (err) {
      setError(t('error_loading_employees'));
    } finally {
      setLoading(false);
    }
  };

  const handleTeamSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedTeam(value);
    setSelectedEmployee("");
    setPassword("");
    setError(null);
    
    if (value) {
      loadTeamEmployees(parseInt(value));
    } else {
      setEmployees([]);
    }
  };

  const handleEmployeeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    
    setSelectedEmployee(value);
    setError(null);
    
    // Seçilen çalışanın şifresini otomatik doldur (geliştirme amaçlı)
    const selectedEmp = employees.find(emp => String(emp.id) === value);
    if (selectedEmp) {
      setPassword(selectedEmp.password || '');
    }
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

      // Önce seçilen çalışanı bul
      const selectedEmp = employees.find(emp => String(emp.id) === selectedEmployee);
      if (!selectedEmp) {
        setError(t('error_validating_credentials'));
        return;
      }

      try {
        // Tip dönüşümü: employeeId'yi string olarak zorla
        const empId = String(selectedEmployee);
        
        // API'ye istek at
        const response = await validateEmployeeSkills(empId, password);
        
        // Başarılı giriş durumunda kullanıcı bilgilerini localStorage'a kaydet
        localStorage.setItem('currentEmployee', JSON.stringify(selectedEmp));
        
        // Eğer skills verisi varsa ve geçerliyse, skill rating sayfasına yönlendir
        if (response && response.skills && Array.isArray(response.skills)) {
          // Store skills data in localStorage
          localStorage.setItem('employeeSkills', JSON.stringify(response.skills));
          navigate('/rating', { state: { skills: response.skills } });
        }
        
      } catch (apiError: any) {
        // Özel hata mesajlarını işle
        if (apiError.message === 'Invalid password or employee not found') {
          setError(t('invalid_credentials'));
        } else if (apiError.message === 'Server connection error') {
          setError(t('server_connection_error'));
        } else if (apiError.message === 'Connection timeout') {
          setError(t('connection_timeout'));
        } else if (apiError.message === 'Employee has no skills') {
          setError('Bu çalışanın henüz yetenekleri tanımlanmamış');
        } else if (apiError instanceof Error) {
          setError(apiError.message || t('error_validating_credentials'));
        } else {
          setError(t('error_validating_credentials'));
        }
      }
    } catch (err: any) {
      setError(t('error_validating_credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <div className="mb-8">
        <img 
          src={gspLogo} 
          alt="GSP+ Skill Spark" 
          className="w-32 h-32 object-contain mx-auto mb-4"
        />
        <h1 className="text-3xl font-bold mb-4">GSP<sup>+</sup> Skill Spark</h1>
        <h2 className="text-2xl font-semibold mb-4">{t('welcome_title')}</h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 whitespace-pre-line">
          {t('welcome_message')}
        </p>

        <form 
          ref={formRef}
          onSubmit={handleSubmit} 
          className="max-w-md mx-auto"
        >
          <div className="mb-4">
            <select
              value={selectedTeam}
              onChange={handleTeamSelect}
              disabled={loading}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">{t('select_team')}</option>
              {teams.map((team) => (
                <option 
                  key={team.id} 
                  value={String(team.id)}
                >
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${selectedTeam ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="mb-4">
              <select
                value={selectedEmployee}
                onChange={handleEmployeeSelect}
                disabled={loading || !selectedTeam}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">{t('select_employee')}</option>
                {employees.map((employee) => (
                  <option 
                    key={employee.id} 
                    value={String(employee.id)}
                  >
                    {employee.name}
                  </option>
                ))}
              </select>
            </div>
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
      </div>
    </div>
  );
};

export default Welcome; 