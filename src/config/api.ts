import { Team, TeamsResponse } from '../types';

// Get API URL from environment variables or use default value
export const API_BASE_URL = '/api';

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