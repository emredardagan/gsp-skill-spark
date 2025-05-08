import { Team, TeamsResponse, Employee, EmployeeSkillsResponse } from '../types';

// Get API URL from environment variables or use default value
export const API_BASE_URL = 'http://localhost:4005/api';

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

export const validateEmployeeSkills = async (employeeId: string, password: string): Promise<{ skills: Array<{ id: number; name: string; group_id: number; group_name: string }> }> => {
  try {
    console.log('Sending request to:', `${API_BASE_URL}/employee/skills`);
    console.log('Request payload:', { employeeId, password });

    const response = await fetch(`${API_BASE_URL}/employee/skills`, { 
      headers,
      method: 'POST',
      body: JSON.stringify({ employeeId, password })
    });

    console.log('Response status:', response.status);
    
    // Önce response'un JSON olarak parse edilebilir olduğundan emin olalım
    let data;
    try {
      data = await response.json();
      console.log('Response data:', data);
    } catch (jsonError) {
      console.error('JSON parse error:', jsonError);
      throw new Error('Invalid response format: Cannot parse JSON');
    }

    // Yanıt başarılı değilse
    if (!response.ok) {
      // Eğer API özel bir hata mesajı döndüyse onu kullanalım
      if (data && data.message) {
        throw new Error(data.message);
      }
      // Yoksa HTTP durum koduna göre hata mesajı oluşturalım
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // Yanıt formatını kontrol et
    if (!data || !Array.isArray(data.skills)) {
      console.error('Invalid response structure:', data);
      throw new Error('Invalid response format: skills array missing');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}; 