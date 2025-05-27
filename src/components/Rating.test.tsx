import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import Rating from './Rating';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import * as api from '../config/api'; // Import all exports from api
import { Employee, Skill } from '../types';

// Mock hooks and modules
jest.mock('../context/LanguageContext');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));
jest.mock('../config/api');

const mockUseLanguage = useLanguage as jest.MockedFunction<typeof useLanguage>;
const mockUseNavigate = useNavigate as jest.MockedFunction<typeof useNavigate>;
const mockUpdateEmployeeSelfScore = api.updateEmployeeSelfScore as jest.MockedFunction<typeof api.updateEmployeeSelfScore>;

const mockT = (key: string, lang: string = 'en') => {
  const translations: { [lang: string]: { [key: string]: string } } = {
    en: {
      rating_title: 'Rate Your Skills',
      rating_loading: 'Loading ratings...',
      rating_no_data: 'No skills data found. Please go back and try again.',
      save_ratings: 'Save Ratings',
      back_to_home: 'Back to Home',
      '-- Select rating --': '-- Select rating --',
      'Saving...': 'Saving...',
    },
    tr: {
      rating_title: 'Yeteneklerinizi Değerlendirin',
      rating_loading: 'Değerlendirmeler yükleniyor...',
      rating_no_data: 'Yetenek verisi bulunamadı. Lütfen geri dönüp tekrar deneyin.',
      save_ratings: 'Değerlendirmeleri Kaydet',
      back_to_home: 'Ana Sayfaya Dön',
      '-- Select rating --': '-- Derecelendirme seç --',
      'Saving...': 'Kaydediliyor...',
    },
  };
  return translations[lang][key] || key;
};

const mockEmployee: Employee = {
  id: 1,
  name: 'Test Employee',
  team_id: 1,
  // password not needed for this component's direct rendering logic
};

const mockSkills: Skill[] = [
  { id: 1, name: 'Skill A', category_id: 1, groupName: 'Technical Skills', score: 0, description: 'Description for Skill A' },
  { id: 2, name: 'Skill B', category_id: 1, groupName: 'Technical Skills', score: 5, description: 'Description for Skill B' },
  { id: 3, name: 'Skill C', category_id: 2, groupName: 'Soft Skills', score: undefined }, // Test undefined score
];

describe('Rating Component', () => {
  let mockNavigateFn: jest.Mock;
  let mockLocalStorageGetItem: jest.Mock;
  let mockLocalStorageSetItem: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigateFn = jest.fn();
    mockUseNavigate.mockReturnValue(mockNavigateFn);
    mockUseLanguage.mockReturnValue({
      language: 'en',
      setLanguage: jest.fn(),
      t: (key: string) => mockT(key, 'en'),
      translations: {},
    });

    mockLocalStorageGetItem = jest.fn();
    mockLocalStorageSetItem = jest.fn();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: mockLocalStorageGetItem,
        setItem: mockLocalStorageSetItem,
        removeItem: jest.fn(),
        clear: jest.fn(),
        key: jest.fn(),
        length: 0,
      },
      writable: true,
    });

    mockUpdateEmployeeSelfScore.mockResolvedValue(undefined); // Default success
  });

  // setupTestEnvironment will be called explicitly by tests that need a specific setup
  const setupTestEnvironment = (employee: Employee | null, skills: Skill[] | null) => {
    mockLocalStorageGetItem.mockImplementation((key: string) => {
      if (key === 'currentEmployee') return employee ? JSON.stringify(employee) : null;
      if (key === 'employeeSkills') return skills ? JSON.stringify(skills) : null;
      return null;
    });
  };
  
  // renderComponent will handle the rendering within act
  const renderComponent = async () => {
    await act(async () => {
      render(<Rating />);
    });
  };


  test('renders "no data" message if skills are not found in localStorage', async () => {
    setupTestEnvironment(mockEmployee, null);
    await renderComponent();
    await waitFor(() => {
      expect(screen.getByText(mockT('rating_no_data', 'en'))).toBeInTheDocument();
    });
  });
  
  test('renders "no data" message if skills array is empty', async () => {
    setupTestEnvironment(mockEmployee, []);
    await renderComponent();
    await waitFor(() => {
      expect(screen.getByText(mockT('rating_no_data', 'en'))).toBeInTheDocument();
    });
  });

  describe('When data is present in localStorage', () => {
    beforeEach(async () => {
      setupTestEnvironment(mockEmployee, mockSkills);
      await renderComponent();
    });

    test('renders component title', () => {
      expect(screen.getByRole('heading', { name: mockT('rating_title', 'en') })).toBeInTheDocument();
    });

    test('displays skill groups, skill names, descriptions, and initial ratings', async () => {
      await waitFor(() => { 
        expect(screen.getByText('Technical Skills')).toBeInTheDocument();
        expect(screen.getByText('Soft Skills')).toBeInTheDocument();
      });

      // Skill A
      await waitFor(async () => {
        const skillARow = screen.getByText('Skill A').closest('div.p-4');
        expect(skillARow).not.toBeNull();
        const scoreCircle = within(skillARow!).getByText('0');
        expect(scoreCircle).toHaveClass('w-8'); // Check it's the score circle
        const select = skillARow!.querySelector('select');
        expect(select).toHaveValue('0');
      });

      // Skill B
      await waitFor(async () => {
        const skillBRow = screen.getByText('Skill B').closest('div.p-4');
        expect(skillBRow).not.toBeNull();
        const scoreCircle = within(skillBRow!).getByText('5');
        expect(scoreCircle).toHaveClass('w-8');
        const select = skillBRow!.querySelector('select');
        expect(select).toHaveValue('5');
      });

      // Skill C (undefined score, should show '-')
      await waitFor(async () => {
        const skillCRow = screen.getByText('Skill C').closest('div.p-4');
        expect(skillCRow).not.toBeNull();
        const scoreCircle = within(skillCRow!).getByText('-');
        expect(scoreCircle).toHaveClass('w-8');
        const select = skillCRow!.querySelector('select');
        expect(select).toHaveValue(''); // Placeholder selected
      });
    });

    test('changing a skill rating updates localStorage and displayed score', async () => {
      let skillARow: HTMLElement | null = null;
      await waitFor(async () => {
        skillARow = screen.getByText('Skill A').closest('div.p-4');
        expect(skillARow).not.toBeNull();
      });
      expect(skillARow).not.toBeNull(); // Ensure skillARow is not null for TypeScript

      const skillASelect = skillARow!.querySelector('select');
      expect(skillASelect).toBeDefined();
      expect(skillASelect).toHaveValue('0'); 

      await act(async () => {
        fireEvent.change(skillASelect!, { target: { value: '7' } }); 
      });
      
      await waitFor(() => {
        expect(mockLocalStorageSetItem).toHaveBeenCalledWith(
          'employeeSkills',
          JSON.stringify([
            { ...mockSkills[0], score: 7 },
            mockSkills[1],
            mockSkills[2],
          ])
        );
      });
      
      const scoreCircleInRow = within(skillARow!).getByText('7');
      expect(scoreCircleInRow).toBeInTheDocument();
      expect(scoreCircleInRow).toHaveClass('w-8');
      expect(skillASelect).toHaveValue('7');
    });

    test('form submission calls API and navigates to /thanks', async () => {
      await waitFor(() => expect(screen.getByText('Skill A')).toBeInTheDocument()); 
      
      // Ensure API mock resolves successfully for this test
      mockUpdateEmployeeSelfScore.mockResolvedValue(undefined); 

      const saveButton = screen.getByRole('button', { name: mockT('save_ratings', 'en') });
      await act(async () => {
        fireEvent.click(saveButton);
      });

      const expectedPayload = {
        employeeId: mockEmployee.id,
        skills: mockSkills.filter(s => s.score !== undefined).map(s => ({ skillId: s.id, selfScore: s.score as number })),
      };

      await waitFor(() => {
        expect(mockUpdateEmployeeSelfScore).toHaveBeenCalledWith(expectedPayload);
      });
      await waitFor(() => {
         expect(mockNavigateFn).toHaveBeenCalledWith('/thanks');
      });
      // Check submitting state text after navigation might be tricky as component might unmount
      // Instead, check for the button's disabled state and text *during* submission if possible,
      // or ensure it's no longer "Saving..." if submission completes very fast.
      // For this test, we'll rely on the navigation and API call.
      // We can check the button *before* the waitFor for navigation.
      expect(screen.getByRole('button', { name: mockT('Saving...', 'en') })).toBeDisabled();
    });
    
    test('form submission with missing currentEmployee uses default ID (1)', async () => {
        // This test needs a fresh render with specific localStorage setup
        setupTestEnvironment(null, mockSkills); // No employee, but skills are present
        await renderComponent(); // Render the component
        await waitFor(() => expect(screen.getByText('Skill A')).toBeInTheDocument());


        const saveButton = screen.getByRole('button', { name: mockT('save_ratings', 'en') });
        await act(async () => {
            fireEvent.click(saveButton);
        });

        const expectedPayload = {
            employeeId: 1, // Default ID from component logic
            skills: mockSkills.filter(s => s.score !== undefined).map(s => ({ skillId: s.id, selfScore: s.score as number })),
        };
        await waitFor(() => {
            expect(mockUpdateEmployeeSelfScore).toHaveBeenCalledWith(expectedPayload);
            expect(mockNavigateFn).toHaveBeenCalledWith('/thanks');
        });
    });


    test('handles API error on submission and shows alert', async () => {
      const errorMessage = 'API Error';
      mockUpdateEmployeeSelfScore.mockRejectedValueOnce(new Error(errorMessage));
      window.alert = jest.fn(); 

      await waitFor(() => expect(screen.getByText('Skill A')).toBeInTheDocument());
      
      const saveButton = screen.getByRole('button', { name: mockT('save_ratings', 'en') });
      await act(async () => {
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(mockUpdateEmployeeSelfScore).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalledWith('Failed to save ratings');
      });
      expect(mockNavigateFn).not.toHaveBeenCalled();
      // Button should be re-enabled and show original text
      expect(screen.getByRole('button', { name: mockT('save_ratings', 'en') })).not.toBeDisabled();
    });
  });

  test('back to home button navigates to /', async () => {
    setupTestEnvironment(mockEmployee, mockSkills);
    await renderComponent();
    await waitFor(() => expect(screen.getByText('Skill A')).toBeInTheDocument());

    const backButton = screen.getByRole('button', { name: mockT('back_to_home', 'en') });
    fireEvent.click(backButton);
    expect(mockNavigateFn).toHaveBeenCalledWith('/');
  });
});
