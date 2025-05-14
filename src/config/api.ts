import { Team, TeamsResponse, Employee, SkillRatingPayload } from '../types';

// Detect if running locally or from host
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
// Use localhost for local development, IP for host access
export const API_BASE_URL = isLocalhost 
  ? 'http://localhost:4005/api'
  : 'http://192.168.0.175:4005/api';

// Browser information

// API key
export const API_KEY = '38f48b70-9005-4718-b865-aeb5b94d7457';

const headers = {
  'x-api-key': API_KEY,
  'Content-Type': 'application/json'
};

export const fetchTeams = async (): Promise<Team[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/teams`, { 
      headers,
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: TeamsResponse = await response.json();
    return data.teams;
  } catch (error) {
    throw error;
  }
};

export const fetchEmployees = async (): Promise<Employee[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/employee/all`, { 
      headers,
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.employees;
  } catch (error) {
    throw error;
  }
};

// Test fonksiyonu - API çağrısının doğru çalışıp çalışmadığını kontrol etmek için
export const testApiConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/employee/all`, { 
      headers,
      method: 'GET'
    });
    
    return response.ok;
  } catch (error) {
    return false;
  }
};

export const validateEmployeeSkills = async (employeeId: string, password: string): Promise<{ skills: Array<{ id: number; name: string; groupId: number; groupName: string }> }> => {
  try {
    // Tip kontrolü: employeeId'nin string olduğundan emin ol
    const empId = String(employeeId);

    // Bağlantı timeout kontrolü ekleyelim
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      // Basit kontrol - fetch'in varlığını ve çalıştığını kontrol et
      if (typeof fetch !== 'function') {
        throw new Error('Fetch API is not available in this environment!');
      }
      
      const requestUrl = `${API_BASE_URL}/employee/skills`;
      
      const startTime = new Date().getTime();
      
      const response = await fetch(`${API_BASE_URL}/employee/skills`, { 
        headers,
        method: 'POST',
        body: JSON.stringify({ employeeId: empId, password }),
        signal: controller.signal
      }).catch(err => {
        throw err;
      });

      const endTime = new Date().getTime();

      clearTimeout(timeoutId);
      
      // İlk olarak response clone'u alalım
      const responseClone = response.clone();
      
      // Yanıtı text olarak almaya çalış (daha güvenli)
      const responseText = await response.text().catch(err => {
        return '';
      });
      
      // Text yanıtı JSON'a dönüştürmeye çalış
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch (jsonError) {
        if (response.status === 401) {
          throw new Error('Invalid password or employee not found');
        } else {
          throw new Error('Invalid response format: Cannot parse JSON');
        }
      }
      
      // 401 Unauthorized özel durumu kontrol et
      if (response.status === 401) {
        throw new Error(data?.error || 'Invalid password or employee not found');
      }
      
      // Yanıt başarılı değilse
      if (!response.ok) {
        // Eğer API özel bir hata mesajı döndüyse onu kullanalım
        if (data && data.message) {
          throw new Error(data.message);
        } else if (data && data.error) {
          throw new Error(data.error);
        }
        // Yoksa HTTP durum koduna göre hata mesajı oluşturalım
        throw new Error(`HTTP Error: ${response.status}`);
      }

      // Yanıt formatını kontrol et
      if (!data || !Array.isArray(data.skills)) {
        if (data && data.error === "Employee has no skills") {
          throw new Error('Employee has no skills');
        }
        throw new Error('Invalid response format: skills array missing');
      }

      return data;
    } catch (fetchError: any) {
      // AbortController ile timeout kontrolü
      if (fetchError.name === 'AbortError') {
        throw new Error('Connection timeout');
      }
      
      // Ağ hatalarını ele al
      if (fetchError instanceof TypeError && fetchError.message.includes('Failed to fetch')) {
        throw new Error('Server connection error');
      }
      
      throw fetchError;
    }
  } catch (error) {
    throw error;
  }
};

export const fetchTeamEmployees = async (teamId: number): Promise<Employee[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/teams/${teamId}/employees`, { 
      headers,
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.employees;
  } catch (error) {
    throw error;
  }
};

export const updateEmployeeSelfScore = async (payload: SkillRatingPayload): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/employee/update-self-score`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
}; 