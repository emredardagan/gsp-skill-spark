import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import Welcome from './Welcome';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import * as api from '../config/api'; // Import all exports from api
import { Team, Employee, Skill } from '../types'; // Assuming types are exported

// Mock hooks
jest.mock('../context/LanguageContext');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'), // import and retain default behavior
  useNavigate: jest.fn(),
}));

// Mock API functions
jest.mock('../config/api');

const mockUseLanguage = useLanguage as jest.MockedFunction<typeof useLanguage>;
const mockUseNavigate = useNavigate as jest.MockedFunction<typeof useNavigate>;
const mockFetchTeams = api.fetchTeams as jest.MockedFunction<typeof api.fetchTeams>;
const mockFetchTeamEmployees = api.fetchTeamEmployees as jest.MockedFunction<typeof api.fetchTeamEmployees>;
const mockValidateEmployeeSkills = api.validateEmployeeSkills as jest.MockedFunction<typeof api.validateEmployeeSkills>;

const mockT = (key: string) => {
  const translations: { [key: string]: string } = {
    welcome_title: 'Welcome to Skill Spark',
    welcome_message: 'Please select your team and employee to continue.',
    select_team: 'Select Team',
    select_employee: 'Select Employee',
    enter_password: 'Enter Password',
    login: 'Login',
    loading: 'Loading...',
    error_loading_teams: 'Error loading teams.',
    error_loading_employees: 'Error loading employees.',
    please_select_employee: 'Please select an employee and enter the password.',
    invalid_credentials: 'Invalid credentials.',
    error_validating_credentials: 'Error validating credentials.',
    server_connection_error: 'Server connection error.',
    connection_timeout: 'Connection timeout.',
  };
  return translations[key] || key;
};

const mockTeams: Team[] = [
  { id: 1, name: 'Team Alpha' },
  { id: 2, name: 'Team Beta' },
];

const mockEmployeesTeam1: Employee[] = [
  { id: 101, name: 'Alice Smith', team_id: 1, password: 'password123', skills: [] },
  { id: 102, name: 'Bob Johnson', team_id: 1, password: 'password456', skills: [] },
];

const mockSkills: Skill[] = [
  { id: 1, name: 'Skill A', rating: 0, category_id: 1 },
  { id: 2, name: 'Skill B', rating: 0, category_id: 1 },
];

describe('Welcome Component', () => {
  let mockNavigate: jest.Mock;
  let mockLocalStorage: Storage;

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate = jest.fn();
    mockUseNavigate.mockReturnValue(mockNavigate);
    mockUseLanguage.mockReturnValue({
      language: 'en',
      setLanguage: jest.fn(),
      t: mockT,
      translations: {},
    });

    mockFetchTeams.mockResolvedValue(mockTeams);
    mockFetchTeamEmployees.mockResolvedValue(mockEmployeesTeam1);
    mockValidateEmployeeSkills.mockResolvedValue({ skills: mockSkills });
    
    mockLocalStorage = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
      key: jest.fn(),
      length: 0,
    };
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });
  });

  const renderComponent = async () => {
    // Wrap render in act to capture useEffect updates like initial team loading
    await act(async () => {
      render(<Welcome />);
    });
  };

  test('renders without crashing and shows initial elements', async () => {
    await renderComponent();
    expect(screen.getByText('Welcome to Skill Spark')).toBeInTheDocument();
    
    // Wait for initial teams to load (call from useEffect)
    await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1));

    const selects = screen.getAllByRole('combobox');
    expect(selects).toHaveLength(2);
    expect(selects[0]).toBeEnabled(); // Team select
    expect(selects[1]).toBeDisabled(); // Employee select
    
    const passwordInput = screen.getByPlaceholderText(mockT('enter_password'));
    expect(passwordInput).toBeInTheDocument();
    // Adding a specific waitFor for the password input's disabled state.
    await waitFor(() => expect(passwordInput).toBeDisabled());
    expect(screen.getByRole('button', { name: mockT('login') })).toBeDisabled();
  });

  test('team selection enables employee dropdown and fetches employees', async () => {
    await renderComponent();
    await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1)); 

    const teamSelect = screen.getAllByRole('combobox')[0];
    await act(async () => {
      fireEvent.change(teamSelect, { target: { value: '1' } }); 
    });

    await waitFor(() => expect(mockFetchTeamEmployees).toHaveBeenCalledWith(1));
    
    const employeeSelect = screen.getAllByRole('combobox')[1];
    expect(employeeSelect).toBeEnabled();
    
    const passwordInput = screen.getByPlaceholderText(mockT('enter_password'));
    // Adding a specific waitFor for the password input's disabled state.
    await waitFor(() => expect(passwordInput).toBeDisabled());
  });

  test('employee selection enables password input', async () => {
    await renderComponent();
    await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1));

    const teamSelect = screen.getAllByRole('combobox')[0];
    await act(async () => {
      fireEvent.change(teamSelect, { target: { value: '1' } });
    });
    await waitFor(() => expect(mockFetchTeamEmployees).toHaveBeenCalledWith(1));
    
    const employeeSelect = screen.getAllByRole('combobox')[1];
    await screen.findByText(mockEmployeesTeam1[0].name); // Wait for employee options
    await act(async () => {
      fireEvent.change(employeeSelect, { target: { value: String(mockEmployeesTeam1[0].id) } });
    });

    expect(screen.getByPlaceholderText(mockT('enter_password'))).toBeEnabled();
    expect(screen.getByPlaceholderText(mockT('enter_password'))).toHaveValue(mockEmployeesTeam1[0].password); // Auto-filled
    expect(screen.getByRole('button', { name: mockT('login') })).toBeEnabled();
  });

  describe('Form Submission', () => {
    beforeEach(async () => {
        await renderComponent(); // Ensures initial useEffect runs in act
        await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1));

        const teamSelect = screen.getAllByRole('combobox')[0];
        await act(async () => {
          fireEvent.change(teamSelect, { target: { value: '1' } });
        });
        await waitFor(() => expect(mockFetchTeamEmployees).toHaveBeenCalledWith(1));

        const employeeSelect = screen.getAllByRole('combobox')[1];
        await screen.findByText(mockEmployeesTeam1[0].name);
        await act(async () => {
          fireEvent.change(employeeSelect, { target: { value: String(mockEmployeesTeam1[0].id) } });
        });
        
        const passwordInput = screen.getByPlaceholderText(mockT('enter_password'));
        // Ensure password is correct if not auto-filled or if test needs a specific value
        if (passwordInput.value !== mockEmployeesTeam1[0].password) {
             await act(async () => { // Wrap state-updating event in act
                fireEvent.change(passwordInput, { target: { value: mockEmployeesTeam1[0].password } });
            });
        }
    });

    test('successful login navigates to /rating and stores data in localStorage', async () => {
      const loginButton = screen.getByRole('button', { name: mockT('login') });
      await act(async () => {
        fireEvent.click(loginButton);
      });

      await waitFor(() => expect(mockValidateEmployeeSkills).toHaveBeenCalledWith(
        String(mockEmployeesTeam1[0].id),
        mockEmployeesTeam1[0].password
      ));

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'currentEmployee',
        JSON.stringify(mockEmployeesTeam1[0])
      );
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'employeeSkills',
        JSON.stringify(mockSkills)
      );
      expect(mockNavigate).toHaveBeenCalledWith('/rating', { state: { skills: mockSkills } });
    });

    test('failed login (invalid password) shows error message', async () => {
      mockValidateEmployeeSkills.mockRejectedValueOnce(new Error('Invalid password or employee not found'));
      
      const loginButton = screen.getByRole('button', { name: mockT('login') });
      await act(async () => {
        fireEvent.click(loginButton);
      });

      await waitFor(() => expect(mockValidateEmployeeSkills).toHaveBeenCalled());
      expect(await screen.findByText(mockT('invalid_credentials'))).toBeInTheDocument();
      expect(mockNavigate).not.toHaveBeenCalled();
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });
    
    test('shows error if employee has no skills', async () => {
      mockValidateEmployeeSkills.mockRejectedValueOnce(new Error('Employee has no skills'));
      
      const loginButton = screen.getByRole('button', { name: mockT('login') });
      await act(async () => {
        fireEvent.click(loginButton);
      });

      await waitFor(() => expect(mockValidateEmployeeSkills).toHaveBeenCalled());
      expect(await screen.findByText('Bu çalışanın henüz yetenekleri tanımlanmamış')).toBeInTheDocument();
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe('API Error Handling', () => {
    test('handles error when fetching teams', async () => {
      mockFetchTeams.mockRejectedValueOnce(new Error('Network Error'));
      await act(async () => {
        renderComponent();
      });
      await waitFor(() => expect(screen.getByText(mockT('error_loading_teams'))).toBeInTheDocument());
    });

    test('handles error when fetching team employees', async () => {
      await act(async () => {
        renderComponent();
      });
      await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1));
      
      mockFetchTeamEmployees.mockRejectedValueOnce(new Error('Failed to fetch employees'));
      const teamSelect = screen.getAllByRole('combobox')[0];
      await act(async () => {
        fireEvent.change(teamSelect, { target: { value: '1' } });
      });

      await waitFor(() => expect(screen.getByText(mockT('error_loading_employees'))).toBeInTheDocument());
    });
  });
  
  describe('Loading States', () => {
    test('shows loading state during team fetch', async () => {
      mockFetchTeams.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(mockTeams), 50)));
      await act(async () => {
         renderComponent();
      });
      // During the initial load (teams), the team select is disabled.
      expect(screen.getAllByRole('combobox')[0]).toBeDisabled();
      // The button text will be "Loading..." because `loading` state is true.
      expect(screen.getByRole('button', { name: mockT('loading') })).toBeInTheDocument();
      await waitFor(() => expect(screen.getAllByRole('combobox')[0]).toBeEnabled()); // Wait for load to complete
    });

    test('shows loading state during employee fetch', async () => {
      await act(async () => {
        renderComponent();
      });
      await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1)); 

      mockFetchTeamEmployees.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(mockEmployeesTeam1), 50)));
      
      const teamSelect = screen.getAllByRole('combobox')[0];
      await act(async () => {
        fireEvent.change(teamSelect, { target: { value: '1' } });
      });

      expect(screen.getAllByRole('combobox')[1]).toBeDisabled();
      // Button should be in loading state because the parent form is loading
      expect(screen.getByRole('button', { name: mockT('loading') })).toBeInTheDocument();
      await waitFor(() => expect(screen.getAllByRole('combobox')[1]).toBeEnabled()); // Wait for load
    });

    test('shows loading state during login validation', async () => {
      await act(async () => {
        renderComponent();
      });
      await waitFor(() => expect(mockFetchTeams).toHaveBeenCalledTimes(1));
      const teamSelect = screen.getAllByRole('combobox')[0];
      await act(async () => {
        fireEvent.change(teamSelect, { target: { value: '1' } });
      });
      await waitFor(() => expect(mockFetchTeamEmployees).toHaveBeenCalledWith(1));
      await screen.findByText(mockEmployeesTeam1[0].name);
      const employeeSelect = screen.getAllByRole('combobox')[1];
      await act(async () => {
        fireEvent.change(employeeSelect, { target: { value: String(mockEmployeesTeam1[0].id) } });
      });
      const passwordInput = screen.getByPlaceholderText(mockT('enter_password'));
      await act(async () => {
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
      });

      mockValidateEmployeeSkills.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ skills: mockSkills }), 50)));
      
      const loginButton = screen.getByRole('button', { name: mockT('login') });
      await act(async () => {
        fireEvent.click(loginButton);
      });

      expect(screen.getByRole('button', { name: mockT('loading') })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: mockT('loading') })).toBeDisabled();
      expect(screen.getAllByRole('combobox')[0]).toBeDisabled(); 
      expect(screen.getAllByRole('combobox')[1]).toBeDisabled(); 
      expect(screen.getByPlaceholderText(mockT('enter_password'))).toBeDisabled();
      await waitFor(() => expect(screen.getByRole('button', {name: mockT('login')})).toBeEnabled()); // Wait for validation
    });
  });
});
