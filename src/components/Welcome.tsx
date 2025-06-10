import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import gspLogo from "../assets/gsp.png";
import { useLanguage } from "../context/LanguageContext";
import { validateEmployeeSkillsByEmail, clearAuthToken } from "../config/api";

const Welcome: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Component mount olduğunda eski token'ı temizle
  useEffect(() => {
    clearAuthToken();
  }, []);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setError(null);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError(t('please_enter_email_password'));
      return;
    }

    try {
      setLoading(true);
      setError(null);

      try {
        // API'ye email ve password ile istek at
        const response = await validateEmployeeSkillsByEmail(email, password);
        
        // Başarılı giriş durumunda kullanıcı bilgilerini localStorage'a kaydet
        localStorage.setItem('currentEmployee', JSON.stringify(response.employee));
        
        // Eğer skills verisi varsa ve geçerliyse, skill rating sayfasına yönlendir
        if (response && response.skills && Array.isArray(response.skills)) {
          // Store skills data in localStorage
          localStorage.setItem('employeeSkills', JSON.stringify(response.skills));
          navigate('/rating', { state: { skills: response.skills } });
        }
        
      } catch (apiError: any) {
        // Özel hata mesajlarını işle
        if (apiError.message === 'Invalid email or password') {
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
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder={t('enter_email')}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={loading}
              required
            />
          </div>

          <div className="mb-4">
            <input
              type="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder={t('enter_password')}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={loading}
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password}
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