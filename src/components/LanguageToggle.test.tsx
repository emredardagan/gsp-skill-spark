import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../context/LanguageContext';

// Mock the useLanguage hook
jest.mock('../context/LanguageContext');

const mockUseLanguage = useLanguage as jest.MockedFunction<typeof useLanguage>;

describe('LanguageToggle Component', () => {
  it('renders without crashing', () => {
    mockUseLanguage.mockReturnValue({
      language: 'en',
      setLanguage: jest.fn(),
      translations: {},
    });
    render(<LanguageToggle />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('displays the current language (EN)', () => {
    mockUseLanguage.mockReturnValue({
      language: 'en',
      setLanguage: jest.fn(),
      translations: {},
    });
    render(<LanguageToggle />);
    expect(screen.getByText('EN')).toBeInTheDocument();
  });

  it('displays the current language (TR)', () => {
    mockUseLanguage.mockReturnValue({
      language: 'tr',
      setLanguage: jest.fn(),
      translations: {},
    });
    render(<LanguageToggle />);
    expect(screen.getByText('TR')).toBeInTheDocument();
  });

  it('calls setLanguage with "tr" when current language is "en" and button is clicked', () => {
    const mockSetLanguage = jest.fn();
    mockUseLanguage.mockReturnValue({
      language: 'en',
      setLanguage: mockSetLanguage,
      translations: {},
    });
    render(<LanguageToggle />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(mockSetLanguage).toHaveBeenCalledWith('tr');
  });

  it('calls setLanguage with "en" when current language is "tr" and button is clicked', () => {
    const mockSetLanguage = jest.fn();
    mockUseLanguage.mockReturnValue({
      language: 'tr',
      setLanguage: mockSetLanguage,
      translations: {},
    });
    render(<LanguageToggle />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(mockSetLanguage).toHaveBeenCalledWith('en');
  });
});
