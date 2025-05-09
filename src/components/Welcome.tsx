import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gspLogo from "../assets/gsp.png";
import { useLanguage } from "../context/LanguageContext";
import { Employee } from "../types";
import { fetchEmployees, validateEmployeeSkills } from "../config/api";

// Debug: Bileşenin dışında, global scope'ta bir console.log
console.log('Welcome component is being loaded');

const Welcome: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseData, setResponseData] = useState<any>(null);
  const apiCallMade = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!apiCallMade.current) {
      loadEmployees();
      apiCallMade.current = true;
    }
  }, []);

  // Form event listener ekle
  useEffect(() => {
    if (formRef.current) {
      console.log('Setting up form submit event listener');
      const form = formRef.current;
      
      const handleFormSubmit = (e: Event) => {
        console.log('Form submit event triggered');
        // Burada herhangi bir işlem yapmamıza gerek yok, sadece izliyoruz
      };
      
      form.addEventListener('submit', handleFormSubmit);
      
      return () => {
        form.removeEventListener('submit', handleFormSubmit);
      };
    }
  }, [formRef.current]);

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

  // Debug: employeees yüklendiğinde tümünü konsola yaz
  useEffect(() => {
    if (employees.length > 0) {
      console.log('Loaded employees:');
      employees.forEach(emp => {
        console.log(`- ID: ${emp.id}, Type: ${typeof emp.id}, Name: ${emp.name}, Team: ${emp.teamName}, Password: ${emp.password}`);
      });
    }
  }, [employees]);

  const handleEmployeeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    console.log('Select changed to:', value);
    console.log('Select value type:', typeof value);
    
    setSelectedEmployee(value);
    setError(null);
    
    // Seçilen çalışanın şifresini otomatik doldur (geliştirme amaçlı)
    const selectedEmp = employees.find(emp => String(emp.id) === value);
    if (selectedEmp) {
      console.log('Found selected employee:', selectedEmp);
      console.log('Auto-filling password:', selectedEmp.password);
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
      setResponseData(null);

      // Önce seçilen çalışanı bul
      const selectedEmp = employees.find(emp => emp.id === selectedEmployee);
      if (!selectedEmp) {
        setError(t('error_validating_credentials'));
        return;
      }

      // Debug: seçilen çalışan ve şifre bilgilerini konsola yazdır
      console.log('Login attempt with these credentials:');
      console.log('employeeId (type):', typeof selectedEmployee);
      console.log('employeeId (value):', selectedEmployee);
      console.log('password (type):', typeof password);
      console.log('password (value):', password);
      console.log('Selected employee details:', selectedEmp);

      try {
        // Tip dönüşümü: employeeId'yi string olarak zorla
        const empId = String(selectedEmployee);
        
        // API'ye istek at
        const response = await validateEmployeeSkills(empId, password);
        console.log('Login successful! Response:', response);
        
        // API yanıtını state'e kaydet ve doğrudan göster
        setResponseData(response);
        
        // Başarılı giriş durumunda kullanıcı bilgilerini localStorage'a kaydet
        localStorage.setItem('currentEmployee', JSON.stringify(selectedEmp));
        
        // Eğer skills verisi varsa ve geçerliyse, rates sayfasına yönlendir
        if (response && response.skills && Array.isArray(response.skills)) {
          navigate('/rates', { state: { skills: response.skills } });
        }
        
      } catch (apiError: any) {
        console.error('API Error Details:', apiError);
        console.error('Error message:', apiError.message);
        console.error('Error stack:', apiError.stack);
        
        // Özel hata mesajlarını işle
        if (apiError.message === 'Invalid password or employee not found') {
          setError(t('invalid_credentials'));
        } else if (apiError.message === 'Server connection error') {
          setError(t('server_connection_error'));
        } else if (apiError.message === 'Connection timeout') {
          setError(t('connection_timeout'));
        } else if (apiError instanceof Error) {
          setError(apiError.message || t('error_validating_credentials'));
        } else {
          setError(t('error_validating_credentials'));
        }
        
        // Hata yanıtını göster
        if (apiError.response) {
          try {
            setResponseData({ error: true, details: apiError.response });
          } catch (e) {
            setResponseData({ error: true, message: 'Cannot display error details' });
          }
        } else {
          setResponseData({ 
            error: true, 
            message: apiError.message || 'Unknown error',
            stack: apiError.stack
          });
        }
      }
    } catch (err: any) {
      console.error('Login process error:', err);
      setError(t('error_validating_credentials'));
      setResponseData({ 
        error: true, 
        message: 'Login process failed',
        details: err.message
      });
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
              value={selectedEmployee}
              onChange={handleEmployeeSelect}
              disabled={loading}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">{t('select_employee')}</option>
              {employees.map((employee) => (
                <option 
                  key={employee.id} 
                  value={String(employee.id)}
                  data-id={employee.id}
                  data-password={employee.password}
                >
                  {employee.name} - {employee.teamName} (ID: {employee.id})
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
            onClick={() => console.log('Submit button clicked')}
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