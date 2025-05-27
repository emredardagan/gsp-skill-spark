import React from 'react';
import { render, screen } from '@testing-library/react';
import Rates from './Rates';
import { useLanguage } from '../context/LanguageContext';
import { ScoreDescription } from '../types'; // Assuming ScoreDescription is exported

// Mock the useLanguage hook
jest.mock('../context/LanguageContext');

const mockUseLanguage = useLanguage as jest.MockedFunction<typeof useLanguage>;

// Sample translations for testing
const mockTranslations: { [lang: string]: { [key: string]: string } } = {
  en: {
    rate_scale_title: 'Rating Scale Explanations',
    back_to_home: 'Back to Home',
  },
  tr: {
    rate_scale_title: 'Puanlama Ölçeği Açıklamaları',
    back_to_home: 'Ana Sayfaya Dön',
  },
};

// Score descriptions as defined in the component
const turkishScoreDescriptions: ScoreDescription[] = [
  { score: 0, description: 'Hiç bilgi sahibi değilim', color: 'bg-gray-200' },
  { score: 1, description: 'Çok temel bilgi', color: 'bg-red-200' },
  { score: 2, description: 'Temel seviye', color: 'bg-red-300' },
  { score: 3, description: 'Başlangıç seviyesi', color: 'bg-orange-200' },
  { score: 4, description: 'Orta-alt seviye', color: 'bg-orange-300' },
  { score: 5, description: 'Orta seviye', color: 'bg-yellow-200' },
  { score: 6, description: 'Orta-üst seviye', color: 'bg-yellow-300' },
  { score: 7, description: 'İyi seviye', color: 'bg-green-200' },
  { score: 8, description: 'Çok iyi seviye', color: 'bg-green-300' },
  { score: 9, description: 'Uzman seviye', color: 'bg-green-400' }
];

const englishScoreDescriptions: ScoreDescription[] = [
  { score: 0, description: 'No knowledge', color: 'bg-gray-200' },
  { score: 1, description: 'Very basic knowledge', color: 'bg-red-200' },
  { score: 2, description: 'Basic level', color: 'bg-red-300' },
  { score: 3, description: 'Beginner level', color: 'bg-orange-200' },
  { score: 4, description: 'Lower-intermediate', color: 'bg-orange-300' },
  { score: 5, description: 'Intermediate level', color: 'bg-yellow-200' },
  { score: 6, description: 'Upper-intermediate', color: 'bg-yellow-300' },
  { score: 7, description: 'Good level', color: 'bg-green-200' },
  { score: 8, description: 'Very good level', color: 'bg-green-300' },
  { score: 9, description: 'Expert level', color: 'bg-green-400' }
];


describe('Rates Component', () => {
  const setup = (language: 'en' | 'tr') => {
    mockUseLanguage.mockReturnValue({
      language: language,
      setLanguage: jest.fn(),
      t: (key: string) => mockTranslations[language][key] || key,
      translations: mockTranslations[language],
    });
    render(<Rates />);
  };

  it('renders without crashing', () => {
    setup('en');
    expect(screen.getByRole('heading', { name: mockTranslations.en.rate_scale_title })).toBeInTheDocument();
  });

  describe('Language: English', () => {
    beforeEach(() => setup('en'));

    it('displays the correct title in English', () => {
      expect(screen.getByRole('heading', { name: mockTranslations.en.rate_scale_title })).toBeInTheDocument();
    });

    it('displays the "Back to Home" button with English text', () => {
      expect(screen.getByRole('button', { name: mockTranslations.en.back_to_home })).toBeInTheDocument();
    });

    it('displays all English score descriptions and their scores', () => {
      englishScoreDescriptions.forEach(desc => {
        expect(screen.getByText(desc.score.toString())).toBeInTheDocument();
        expect(screen.getByText(desc.description)).toBeInTheDocument();
        // Check for color class presence on the score container
        const scoreContainer = screen.getByText(desc.score.toString());
        expect(scoreContainer).toHaveClass(desc.color);
      });
    });
  });

  describe('Language: Turkish', () => {
    beforeEach(() => setup('tr'));

    it('displays the correct title in Turkish', () => {
      expect(screen.getByRole('heading', { name: mockTranslations.tr.rate_scale_title })).toBeInTheDocument();
    });

    it('displays the "Back to Home" button with Turkish text', () => {
      expect(screen.getByRole('button', { name: mockTranslations.tr.back_to_home })).toBeInTheDocument();
    });

    it('displays all Turkish score descriptions and their scores', () => {
      turkishScoreDescriptions.forEach(desc => {
        expect(screen.getByText(desc.score.toString())).toBeInTheDocument();
        expect(screen.getByText(desc.description)).toBeInTheDocument();
        // Check for color class presence on the score container
        const scoreContainer = screen.getByText(desc.score.toString());
        expect(scoreContainer).toHaveClass(desc.color);
      });
    });
  });
});
