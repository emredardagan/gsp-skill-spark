import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ThemeToggle from './themeToggle'; // Corrected import name
import { FaSun, FaMoon } from 'react-icons/fa';

// Helper to check for icon presence
const isSunIcon = () => screen.queryByTestId('sun-icon');
const isMoonIcon = () => screen.queryByTestId('moon-icon');

// Mock FaSun and FaMoon to add test-ids
jest.mock('react-icons/fa', () => ({
  FaSun: () => <svg data-testid="sun-icon" />,
  FaMoon: () => <svg data-testid="moon-icon" />,
}));

describe('ThemeToggle Component', () => {
  let mockLocalStorage: Storage;

  beforeEach(() => {
    // Clear mocks and localStorage before each test
    jest.clearAllMocks();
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
    // Reset documentElement class list
    document.documentElement.classList.remove('dark');
  });

  it('renders without crashing', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('button', { name: /toggle theme/i })).toBeInTheDocument();
  });

  describe('Initial theme state', () => {
    it('initializes to light theme by default (no localStorage value)', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue(null);
      render(<ThemeToggle />);
      expect(isMoonIcon()).toBeInTheDocument();
      expect(isSunIcon()).not.toBeInTheDocument();
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('initializes to dark theme if "dark" is in localStorage', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue('dark');
      render(<ThemeToggle />);
      // Need to use act for useEffect updates
      act(() => {
        // Simulate useEffect running
      });
      expect(isSunIcon()).toBeInTheDocument(); // Sun icon for dark theme
      expect(isMoonIcon()).not.toBeInTheDocument();
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('initializes to light theme if "light" is in localStorage', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue('light');
      render(<ThemeToggle />);
       act(() => {
        // Simulate useEffect running
      });
      expect(isMoonIcon()).toBeInTheDocument(); // Moon icon for light theme
      expect(isSunIcon()).not.toBeInTheDocument();
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  describe('Theme toggling', () => {
    it('toggles from light to dark theme', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue('light');
      render(<ThemeToggle />);
      act(() => {
        // Simulate useEffect running
      });

      expect(isMoonIcon()).toBeInTheDocument(); // Initially light
      expect(document.documentElement.classList.contains('dark')).toBe(false);

      const button = screen.getByRole('button', { name: /toggle theme/i });
      fireEvent.click(button);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
      expect(isSunIcon()).toBeInTheDocument(); // Now dark
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('toggles from dark to light theme', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue('dark');
      render(<ThemeToggle />);
      act(() => {
        // Simulate useEffect running
      });

      expect(isSunIcon()).toBeInTheDocument(); // Initially dark
      expect(document.documentElement.classList.contains('dark')).toBe(true);

      const button = screen.getByRole('button', { name: /toggle theme/i });
      fireEvent.click(button);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'light');
      expect(isMoonIcon()).toBeInTheDocument(); // Now light
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('toggles theme and icon correctly when starting with no theme in localStorage (defaults to light)', () => {
      (mockLocalStorage.getItem as jest.Mock).mockReturnValue(null);
      render(<ThemeToggle />);
       act(() => {
        // Simulate useEffect running
      });

      expect(isMoonIcon()).toBeInTheDocument(); // Default light
      expect(document.documentElement.classList.contains('dark')).toBe(false);

      const button = screen.getByRole('button', { name: /toggle theme/i });
      fireEvent.click(button);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
      expect(isSunIcon()).toBeInTheDocument(); // Toggled to dark
      expect(document.documentElement.classList.contains('dark')).toBe(true);

      // Toggle back
      fireEvent.click(button);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'light');
      expect(isMoonIcon()).toBeInTheDocument(); // Toggled back to light
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });
});
