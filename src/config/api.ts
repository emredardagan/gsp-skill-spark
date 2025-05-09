import { Team, TeamsResponse, Employee, EmployeeSkillsResponse } from '../types';

// Detect if running locally or from host
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
// Use localhost for local development, IP for host access
export const API_BASE_URL = isLocalhost 
  ? 'http://localhost:4005/api'
  : 'http://192.168.0.175:4005/api';

// Browser information
console.log('Browser Information:');
console.log('- Host:', window.location.hostname);
console.log('- isLocalhost:', isLocalhost);
console.log('- API_BASE_URL:', API_BASE_URL);
console.log('- User Agent:', navigator.userAgent);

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
    console.error('Error fetching teams:', error);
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
    console.error('Error fetching employees:', error);
    throw error;
  }
};

// Test fonksiyonu - API çağrısının doğru çalışıp çalışmadığını kontrol etmek için
export const testApiConnection = async (): Promise<boolean> => {
  try {
    console.log('Testing API connection to:', API_BASE_URL);
    const response = await fetch(`${API_BASE_URL}/employee/all`, { 
      headers,
      method: 'GET'
    });
    
    console.log('Test API response status:', response.status);
    return response.ok;
  } catch (error) {
    console.error('API connection test failed:', error);
    return false;
  }
};

// Test the connection on load
console.log('Starting API connection test...');
testApiConnection().then(result => {
  console.log('API connection test result:', result ? 'SUCCESS' : 'FAILED');
});

export const validateEmployeeSkills = async (employeeId: string, password: string): Promise<{ skills: Array<{ id: number; name: string; group_id: number; group_name: string }> }> => {
  console.log('validateEmployeeSkills function called');
  
  try {
    // Tip kontrolü: employeeId'nin string olduğundan emin ol
    const empId = String(employeeId);
    
    console.log('API Config for skills validation:', { 
      url: `${API_BASE_URL}/employee/skills`,
      isLocalhost,
      apiBaseUrl: API_BASE_URL
    });
    console.log('Sending request to:', `${API_BASE_URL}/employee/skills`);
    console.log('Request payload (after type conversion):', { 
      employeeId: empId, 
      password,
      employeeIdType: typeof empId,
      passwordType: typeof password
    });

    // Dump the raw JSON being sent
    const rawJson = JSON.stringify({ employeeId: empId, password });
    console.log('Raw JSON being sent:', rawJson);

    // Bağlantı timeout kontrolü ekleyelim
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 saniye timeout

    try {
      console.log('About to make fetch request...');
      // Basit kontrol - fetch'in varlığını ve çalıştığını kontrol et
      if (typeof fetch !== 'function') {
        throw new Error('Fetch API is not available in this environment!');
      }
      
      const requestUrl = `${API_BASE_URL}/employee/skills`;
      console.log(`Making fetch request to: ${requestUrl}`);
      
      const startTime = new Date().getTime();
      console.log('Fetch start time:', startTime);
      
      const response = await fetch(`${API_BASE_URL}/employee/skills`, { 
        headers,
        method: 'POST',
        body: JSON.stringify({ employeeId: empId, password }),
        signal: controller.signal
      }).catch(err => {
        console.error('Fetch threw an error:', err);
        throw err;
      });

      const endTime = new Date().getTime();
      console.log('Fetch completed in', (endTime - startTime), 'ms');

      clearTimeout(timeoutId); // İstek tamamlandığında timeout'u temizle
      
      console.log('Response received:');
      console.log('- Status:', response.status);
      console.log('- Status text:', response.statusText);
      console.log('- Response type:', response.type);
      console.log('- Headers:', [...response.headers.entries()]);
      
      // İlk olarak response clone'u alalım
      const responseClone = response.clone();
      
      // Yanıtı text olarak almaya çalış (daha güvenli)
      console.log('Reading response as text...');
      const responseText = await response.text().catch(err => {
        console.error('Error reading response as text:', err);
        return '';
      });
      console.log('Raw response text:', responseText);
      
      // Text yanıtı JSON'a dönüştürmeye çalış
      let data;
      try {
        console.log('Parsing response text as JSON...');
        data = responseText ? JSON.parse(responseText) : null;
        console.log('Successfully parsed JSON data:', data);
      } catch (jsonError) {
        console.error('JSON parse error:', jsonError);
        
        if (response.status === 401) {
          // Özel hata mesajı döndür
          console.error('401 Unauthorized with unparseable JSON');
          throw new Error('Invalid password or employee not found');
        } else {
          console.error('Non-401 error with unparseable JSON');
          throw new Error('Invalid response format: Cannot parse JSON');
        }
      }
      
      // 401 Unauthorized özel durumu kontrol et
      if (response.status === 401) {
        console.error('Authentication error (401):', data);
        throw new Error(data?.error || 'Invalid password or employee not found');
      }
      
      // Yanıt başarılı değilse
      if (!response.ok) {
        console.error('Response not OK, status:', response.status);
        // Eğer API özel bir hata mesajı döndüyse onu kullanalım
        if (data && data.message) {
          console.error('Error message from API:', data.message);
          throw new Error(data.message);
        } else if (data && data.error) {
          console.error('Error from API:', data.error);
          throw new Error(data.error);
        }
        // Yoksa HTTP durum koduna göre hata mesajı oluşturalım
        console.error('Generic HTTP error');
        throw new Error(`HTTP Error: ${response.status}`);
      }

      // Yanıt formatını kontrol et
      if (!data || !Array.isArray(data.skills)) {
        console.error('Invalid response structure:', data);
        throw new Error('Invalid response format: skills array missing');
      }

      console.log('Successfully validated skills, returning data');
      return data;
    } catch (fetchError: any) {
      console.error('Fetch error caught in inner try/catch:', fetchError);
      
      // AbortController ile timeout kontrolü
      if (fetchError.name === 'AbortError') {
        console.error('Request timed out (AbortError)');
        throw new Error('Connection timeout');
      }
      
      // Ağ hatalarını ele al
      if (fetchError instanceof TypeError && fetchError.message.includes('Failed to fetch')) {
        console.error('Network error detected:', fetchError);
        throw new Error('Server connection error');
      }
      
      console.error('Rethrowing fetch error');
      throw fetchError;
    }
  } catch (error) {
    console.error('API Error in outer try/catch:', error);
    throw error;
  }
}; 