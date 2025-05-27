import React, { ReactNode } from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { LanguageProvider, useLanguage } from './LanguageContext';
import { LanguageContextType } from '../types';

// Mock the translation files
jest.mock('../locales/en.json', () => ({
  greeting: 'Hello',
  farewell: 'Goodbye',
}));
jest.mock('../locales/tr.json', () => ({
  greeting: 'Merhaba',
  farewell: 'Hoşça kal',
}));

// Helper Test Component to consume the context
const TestConsumerComponent: React.FC<{ onLanguageContext?: (context: LanguageContextType) => void }> = ({ onLanguageContext }) => {
  const context = useLanguage();
  if (onLanguageContext) {
    onLanguageContext(context);
  }
  return (
    <div>
      <p data-testid="language">{context.language}</p>
      <p data-testid="greeting">{context.t('greeting')}</p>
      <p data-testid="farewell">{context.t('farewell')}</p>
      <p data-testid="missingKey">{context.t('unknown.key')}</p>
      <button onClick={() => context.setLanguage('tr')}>Switch to TR</button>
      <button onClick={() => context.setLanguage('en')}>Switch to EN</button>
    </div>
  );
};

describe('LanguageContext and LanguageProvider', () => {
  let mockLocalStorageGetItem: jest.Mock;
  let mockLocalStorageSetItem: jest.Mock;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Mock localStorage
    mockLocalStorageGetItem = jest.fn();
    mockLocalStorageSetItem = jest.fn();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: mockLocalStorageGetItem,
        setItem: mockLocalStorageSetItem,
      },
      writable: true,
    });
  });

  test('initializes with default language "en" if localStorage is empty', () => {
    mockLocalStorageGetItem.mockReturnValue(null); // No language saved

    render(
      <LanguageProvider>
        <TestConsumerComponent />
      </LanguageProvider>
    );

    expect(mockLocalStorageGetItem).toHaveBeenCalledWith('language');
    expect(screen.getByTestId('language').textContent).toBe('en');
    expect(screen.getByTestId('greeting').textContent).toBe('Hello'); // From mocked en.json
    expect(mockLocalStorageSetItem).toHaveBeenCalledWith('language', 'en'); // useEffect sets it
  });

  test('initializes with language from localStorage if present', () => {
    mockLocalStorageGetItem.mockReturnValue('tr'); // Turkish saved

    render(
      <LanguageProvider>
        <TestConsumerComponent />
      </LanguageProvider>
    );

    expect(mockLocalStorageGetItem).toHaveBeenCalledWith('language');
    expect(screen.getByTestId('language').textContent).toBe('tr');
    expect(screen.getByTestId('greeting').textContent).toBe('Merhaba'); // From mocked tr.json
    expect(mockLocalStorageSetItem).toHaveBeenCalledWith('language', 'tr'); // useEffect sets it
  });

  test('setLanguage updates language, translations, and localStorage', () => {
    mockLocalStorageGetItem.mockReturnValue('en'); // Start with English

    render(
      <LanguageProvider>
        <TestConsumerComponent />
      </LanguageProvider>
    );

    // Initial state
    expect(screen.getByTestId('language').textContent).toBe('en');
    expect(screen.getByTestId('greeting').textContent).toBe('Hello');

    // Get the button to switch language and click it
    const switchToTrButton = screen.getByRole('button', { name: 'Switch to TR' });
    act(() => {
      fireEvent.click(switchToTrButton);
    });
    
    // Check updated state
    expect(screen.getByTestId('language').textContent).toBe('tr');
    expect(screen.getByTestId('greeting').textContent).toBe('Merhaba'); // Now Turkish
    expect(mockLocalStorageSetItem).toHaveBeenCalledWith('language', 'tr');

    // Switch back to EN
    const switchToEnButton = screen.getByRole('button', { name: 'Switch to EN' });
     act(() => {
      fireEvent.click(switchToEnButton);
    });

    expect(screen.getByTestId('language').textContent).toBe('en');
    expect(screen.getByTestId('greeting').textContent).toBe('Hello');
    expect(mockLocalStorageSetItem).toHaveBeenCalledWith('language', 'en');
  });
  
  test('t function returns the key itself for missing translations', () => {
    mockLocalStorageGetItem.mockReturnValue('en');
    render(
      <LanguageProvider>
        <TestConsumerComponent />
      </LanguageProvider>
    );
    expect(screen.getByTestId('missingKey').textContent).toBe('unknown.key');
  });

  test('useLanguage throws error if used outside of LanguageProvider', () => {
    // Suppress console.error for this specific test as React will log an error
    const originalError = console.error;
    console.error = jest.fn();

    expect(() => render(<TestConsumerComponent />)).toThrow('useLanguage must be used within a LanguageProvider');
    
    // Restore console.error
    console.error = originalError;
  });

  test('provides translations object in context', () => {
    mockLocalStorageGetItem.mockReturnValue('en');
    let capturedContext: LanguageContextType | undefined;
    
    render(
      <LanguageProvider>
        <TestConsumerComponent onLanguageContext={(ctx) => capturedContext = ctx} />
      </LanguageProvider>
    );

    expect(capturedContext).toBeDefined();
    expect(capturedContext?.translations.en.greeting).toBe('Hello');
    expect(capturedContext?.translations.tr.greeting).toBe('Merhaba');
  });
});
