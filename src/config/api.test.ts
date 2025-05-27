import {
  API_BASE_URL,
  API_KEY,
  fetchTeams,
  fetchTeamEmployees,
  validateEmployeeSkills,
  updateEmployeeSelfScore,
  // fetchEmployees, // Not explicitly requested, but good to test if used
  // testApiConnection, // Also good to test
} from './api'; // Adjust path as necessary
import { Team, Employee, SkillRatingPayload } from '../types';

// Helper to mock a successful fetch response
const mockFetchSuccess = (data: any, status = 200) => {
  return jest.fn().mockResolvedValue({
    ok: true,
    status,
    json: jest.fn().mockResolvedValue(data),
    text: jest.fn().mockResolvedValue(JSON.stringify(data)), // For validateEmployeeSkills text parsing
  } as unknown as Response);
};

// Helper to mock a failed fetch response (network or HTTP error)
const mockFetchFailure = (status: number, errorData?: any) => {
  return jest.fn().mockResolvedValue({
    ok: false,
    status,
    json: jest.fn().mockResolvedValue(errorData || {}),
    text: jest.fn().mockResolvedValue(errorData ? JSON.stringify(errorData) : ''),
  } as unknown as Response);
};

// Helper to mock a network error
const mockFetchNetworkError = (errorMessage = 'Failed to fetch') => {
  return jest.fn().mockRejectedValue(new TypeError(errorMessage));
};


describe('API Service Functions', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks(); // Clear mocks before each test
  });

  afterEach(() => {
    global.fetch = originalFetch; // Restore original fetch after each test
    jest.useRealTimers(); // Restore real timers if fake timers were used
  });

  // Common headers
  const expectedHeaders = {
    'x-api-key': API_KEY,
    'Content-Type': 'application/json',
  };

  describe('fetchTeams', () => {
    const mockTeamData: Team[] = [{ id: 1, name: 'Team Alpha' }];

    it('should fetch teams successfully', async () => {
      global.fetch = mockFetchSuccess({ teams: mockTeamData });
      const teams = await fetchTeams();
      expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/teams`, {
        headers: expectedHeaders,
        method: 'GET',
      });
      expect(teams).toEqual(mockTeamData);
    });

    it('should throw an error for network issues', async () => {
      global.fetch = mockFetchNetworkError();
      await expect(fetchTeams()).rejects.toThrow('Failed to fetch');
    });

    it('should throw an error for HTTP errors', async () => {
      global.fetch = mockFetchFailure(500);
      await expect(fetchTeams()).rejects.toThrow('HTTP error! status: 500');
    });
  });

  describe('fetchTeamEmployees', () => {
    const teamId = 1;
    const mockEmployeeData: Employee[] = [{ id: 101, name: 'John Doe', team_id: teamId }];

    it('should fetch team employees successfully', async () => {
      global.fetch = mockFetchSuccess({ employees: mockEmployeeData });
      const employees = await fetchTeamEmployees(teamId);
      expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/teams/${teamId}/employees`, {
        headers: expectedHeaders,
        method: 'GET',
      });
      expect(employees).toEqual(mockEmployeeData);
    });

    it('should throw an error for network issues', async () => {
      global.fetch = mockFetchNetworkError();
      await expect(fetchTeamEmployees(teamId)).rejects.toThrow('Failed to fetch');
    });

    it('should throw an error for HTTP errors', async () => {
      global.fetch = mockFetchFailure(500);
      await expect(fetchTeamEmployees(teamId)).rejects.toThrow('HTTP error! status: 500');
    });
  });

  describe('validateEmployeeSkills', () => {
    const employeeId = '101';
    const password = 'password123';
    const mockSkillsData = { skills: [{ id: 1, name: 'Skill A', groupId: 1, groupName: 'Group 1' }] };

    it('should validate employee skills successfully', async () => {
      global.fetch = mockFetchSuccess(mockSkillsData);
      const result = await validateEmployeeSkills(employeeId, password);
      expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/employee/skills`, {
        headers: expectedHeaders,
        method: 'POST',
        body: JSON.stringify({ employeeId, password }),
        signal: expect.any(AbortSignal), // For timeout
      });
      expect(result).toEqual(mockSkillsData);
    });

    it('should throw "Server connection error" for network issues', async () => {
      global.fetch = mockFetchNetworkError();
      await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Server connection error');
    });
    
    // Increase timeout for this specific test
    it('should throw "Connection timeout" error if request times out', async () => {
      jest.useFakeTimers();
      global.fetch = jest.fn(() => 
        new Promise(resolve => setTimeout(() => resolve({
          ok: true, 
          json: () => Promise.resolve(mockSkillsData),
          text: () => Promise.resolve(JSON.stringify(mockSkillsData)) 
        } as unknown as Response), 15000)) // Delay longer than 10s timeout in API
      );

      const promise = validateEmployeeSkills(employeeId, password);
      jest.advanceTimersByTime(10000); // Advance timer to trigger timeout in API
      await expect(promise).rejects.toThrow('Connection timeout');
      // jest.useRealTimers(); // Moved to afterEach
    }, 15000); // Jest timeout for this test

    it('should throw "Invalid password or employee not found" for 401 error', async () => {
      global.fetch = mockFetchFailure(401, { error: 'Invalid credentials from API' });
      await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Invalid credentials from API');
    });
    
    it('should throw "Invalid password or employee not found" if 401 and no specific error message', async () => {
        global.fetch = mockFetchFailure(401); // No error in body
        await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Invalid password or employee not found');
    });
    
    it('should throw "Employee has no skills" for specific API error', async () => {
      // Adjust mock so that !Array.isArray(data.skills) is true, then the specific error check is hit.
      global.fetch = mockFetchSuccess({ error: "Employee has no skills", skills: null }); 
      await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Employee has no skills');
    });
    
     it('should throw "Invalid response format: skills array missing" if skills array is not present', async () => {
      global.fetch = mockFetchSuccess({ message: "Some data but no skills array" });
      await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Invalid response format: skills array missing');
    });

    it('should throw generic HTTP error for other non-200 responses', async () => {
      global.fetch = mockFetchFailure(500, { message: 'Internal Server Error' });
      await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Internal Server Error');
    });
    
    it('should throw "Invalid response format: Cannot parse JSON" for non-JSON response (not 401)', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true, // Or false, but not 401
            status: 200, // Or any non-401 status
            text: jest.fn().mockResolvedValue("This is not JSON"),
        } as unknown as Response);
        await expect(validateEmployeeSkills(employeeId, password)).rejects.toThrow('Invalid response format: Cannot parse JSON');
    });
  });

  describe('updateEmployeeSelfScore', () => {
    const payload: SkillRatingPayload = {
      employeeId: 1,
      skills: [{ skillId: 1, selfScore: 5 }],
    };
    const mockSuccessResponse = { message: 'Scores updated successfully' };


    it('should update employee self score successfully', async () => {
      // The component expects a JSON response, even if it's just a success message.
      global.fetch = mockFetchSuccess(mockSuccessResponse); 
      const result = await updateEmployeeSelfScore(payload);
      expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/employee/update-self-score`, {
        method: 'POST',
        headers: expectedHeaders,
        body: JSON.stringify(payload),
      });
      expect(result).toEqual(mockSuccessResponse); // Or expect(result).toBeUndefined() if it truly returns void and no JSON
    });

    it('should throw an error for network issues', async () => {
      global.fetch = mockFetchNetworkError();
      await expect(updateEmployeeSelfScore(payload)).rejects.toThrow('Failed to fetch');
    });

    it('should throw an error for HTTP errors with API message', async () => {
      global.fetch = mockFetchFailure(500, { message: 'Server Error Occurred' });
      await expect(updateEmployeeSelfScore(payload)).rejects.toThrow('Server Error Occurred');
    });
    
    it('should throw a generic HTTP error if no API message', async () => {
      global.fetch = mockFetchFailure(400); // Bad Request, no specific message in body
      await expect(updateEmployeeSelfScore(payload)).rejects.toThrow('HTTP error! status: 400');
    });
  });
});
