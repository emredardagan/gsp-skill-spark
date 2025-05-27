import React from 'react';
import { render, screen, act } from '@testing-library/react';
import Thanks from './Thanks';
import { useLanguage } from '../context/LanguageContext';
import { MemoryRouter } from 'react-router-dom'; // Needed because <Link> is used
import { Skill } from '../types';

// Mock hooks
jest.mock('../context/LanguageContext');

// Mock image imports
jest.mock('../assets/0.jpg', () => 'score0.jpg');
jest.mock('../assets/1.jpg', () => 'score1.jpg');
jest.mock('../assets/2.jpg', () => 'score2.jpg');
jest.mock('../assets/3.jpg', () => 'score3.jpg');
jest.mock('../assets/4.jpg', () => 'score4.jpg');
jest.mock('../assets/5.jpg', () => 'score5.jpg');
jest.mock('../assets/6.jpg', () => 'score6.jpg');
jest.mock('../assets/7.jpg', () => 'score7.jpg');
jest.mock('../assets/8.jpg', () => 'score8.jpg');
jest.mock('../assets/9.jpg', () => 'score9.jpg');


const mockUseLanguage = useLanguage as jest.MockedFunction<typeof useLanguage>;

const mockTranslations: { [lang: string]: { [key: string]: string } } = {
  en: {
    thanks_title: 'Thank You!',
    thanks_message: 'Your skill ratings have been successfully submitted.',
    average_skill_score: 'Your Average Skill Level:',
    back_to_home: 'Back to Home',
  },
  tr: {
    thanks_title: 'Teşekkürler!',
    thanks_message: 'Yetenek değerlendirmeleriniz başarıyla gönderildi.',
    average_skill_score: 'Ortalama Yetenek Seviyeniz:',
    back_to_home: 'Ana Sayfaya Dön',
  },
};

// Helper function to get score description (mirroring component's logic for test validation)
const getScoreDescriptionForTest = (score: number, language: 'en' | 'tr'): string => {
  if (language === 'en') {
    switch (score) {
      case 0: return 'Not Rated';
      case 1: return 'Novice';
      case 2: return 'Beginner';
      case 3: return 'Intermediate';
      case 4: return 'Proficient';
      case 5: return 'Skilled';
      case 6: return 'Good';
      case 7: return 'Strong';
      case 8: return 'Very Strong';
      case 9: return 'Excellent';
      default: return 'Not Rated';
    }
  } else { // tr
    switch (score) {
      case 0: return 'Değerlendirilmedi';
      case 1: return 'Acemi';
      case 2: return 'Başlangıç';
      case 3: return 'Orta Seviye';
      case 4: return 'Yeterli';
      case 5: return 'Yetenekli';
      case 6: return 'İyi';
      case 7: return 'Güçlü';
      case 8: return 'Çok Güçlü';
      case 9: return 'Mükemmel';
      default: return 'Değerlendirilmedi';
    }
  }
};


describe('Thanks Component', () => {
  let mockLocalStorageGetItem: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorageGetItem = jest.fn();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: mockLocalStorageGetItem,
        // setItem, removeItem, etc. are not used by Thanks.tsx directly
      },
      writable: true,
    });
  });

  const setup = async (language: 'en' | 'tr', skills: Skill[] | null) => {
    mockUseLanguage.mockReturnValue({
      language: language,
      setLanguage: jest.fn(),
      t: (key: string) => mockTranslations[language][key] || key,
      translations: mockTranslations[language],
    });
    mockLocalStorageGetItem.mockReturnValue(skills ? JSON.stringify(skills) : null);

    // Wrap render in MemoryRouter because Thanks component uses <Link>
    // Also wrap in act because of useEffect hook in Thanks component
    await act(async () => {
      render(
        <MemoryRouter>
          <Thanks />
        </MemoryRouter>
      );
    });
  };

  describe('Basic Rendering and Localization', () => {
    it('renders correctly with default (no skills) state in English', async () => {
      await setup('en', null);
      expect(screen.getByRole('heading', { name: 'Thank You!' })).toBeInTheDocument();
      expect(screen.getByText('Your skill ratings have been successfully submitted.')).toBeInTheDocument();
      expect(screen.getByText('Your Average Skill Level:')).toBeInTheDocument();
      expect(screen.getByText('0.0')).toBeInTheDocument(); // Default average score
      expect(screen.getByText(getScoreDescriptionForTest(0, 'en'))).toBeInTheDocument(); // Default score description
      const image = screen.getByAltText('Score level 0') as HTMLImageElement;
      expect(image.src).toContain('score0.jpg');
      expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
    });

    it('renders correctly with default (no skills) state in Turkish', async () => {
      await setup('tr', null);
      expect(screen.getByRole('heading', { name: 'Teşekkürler!' })).toBeInTheDocument();
      expect(screen.getByText('Yetenek değerlendirmeleriniz başarıyla gönderildi.')).toBeInTheDocument();
      expect(screen.getByText('Ortalama Yetenek Seviyeniz:')).toBeInTheDocument();
      expect(screen.getByText('0.0')).toBeInTheDocument();
      expect(screen.getByText(getScoreDescriptionForTest(0, 'tr'))).toBeInTheDocument();
      const image = screen.getByAltText('Score level 0') as HTMLImageElement; // Alt text is not localized in component
      expect(image.src).toContain('score0.jpg');
      expect(screen.getByRole('link', { name: 'Ana Sayfaya Dön' })).toHaveAttribute('href', '/');
    });
  });

  describe('Average Score Calculation and Display', () => {
    it('calculates and displays average score correctly (EN)', async () => {
      const skills: Skill[] = [
        { id: 1, name: 'A', score: 8, category_id: 1, groupName: 'G1' }, // Very Strong
        { id: 2, name: 'B', score: 5, category_id: 1, groupName: 'G1' }, // Skilled
        { id: 3, name: 'C', score: 2, category_id: 1, groupName: 'G1' }, // Beginner
      ]; // Avg = (8+5+2)/3 = 15/3 = 5.0. Rounded = 5.
      await setup('en', skills);

      expect(screen.getByText('5.0')).toBeInTheDocument(); // Average score
      expect(screen.getByText(getScoreDescriptionForTest(5, 'en'))).toBeInTheDocument(); // Description for score 5
      const image = screen.getByAltText('Score level 5') as HTMLImageElement;
      expect(image.src).toContain('score5.jpg');
    });

    it('handles skills with undefined scores in calculation (TR)', async () => {
      const skills: Skill[] = [
        { id: 1, name: 'A', score: 9, category_id: 1, groupName: 'G1' }, // Mükemmel
        { id: 2, name: 'B', score: undefined, category_id: 1, groupName: 'G1' }, // Not rated, counts as 0 in reduce if not filtered
        { id: 3, name: 'C', score: 6, category_id: 1, groupName: 'G1' }, // İyi
      ]; 
      // Component filters out undefined scores for average calculation: (9+6)/2 = 7.5. Rounded = 8.
      await setup('tr', skills);

      expect(screen.getByText('7.5')).toBeInTheDocument(); 
      expect(screen.getByText(getScoreDescriptionForTest(8, 'tr'))).toBeInTheDocument(); // Description for score 8
      const image = screen.getByAltText('Score level 8') as HTMLImageElement;
      expect(image.src).toContain('score8.jpg');
    });
    
    it('handles case with all skills unrated (score undefined or filtered out)', async () => {
      const skills: Skill[] = [
        { id: 1, name: 'A', score: undefined, category_id: 1, groupName: 'G1' },
        { id: 2, name: 'B', score: undefined, category_id: 1, groupName: 'G1' },
      ];
      // If all are unrated, average should be 0, rounded 0.
      await setup('en', skills);

      expect(screen.getByText('0.0')).toBeInTheDocument(); 
      expect(screen.getByText(getScoreDescriptionForTest(0, 'en'))).toBeInTheDocument(); // Description for score 0
      const image = screen.getByAltText('Score level 0') as HTMLImageElement;
      expect(image.src).toContain('score0.jpg');
    });

     it('rounds average score correctly for image and description (e.g., 4.66 -> 5)', async () => {
      const skills: Skill[] = [
        { id: 1, name: 'A', score: 5, category_id: 1, groupName: 'G1'}, 
        { id: 2, name: 'B', score: 5, category_id: 1, groupName: 'G1'},
        { id: 3, name: 'C', score: 4, category_id: 1, groupName: 'G1'},
      ]; // Avg = (5+5+4)/3 = 14/3 = 4.66... Rounded = 5.
      await setup('en', skills);

      expect(screen.getByText('4.7')).toBeInTheDocument(); // toFixed(1)
      expect(screen.getByText(getScoreDescriptionForTest(5, 'en'))).toBeInTheDocument(); // Skilled
      const image = screen.getByAltText('Score level 5') as HTMLImageElement;
      expect(image.src).toContain('score5.jpg');
    });
  });
});
