import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { ErrorBoundary } from '../../components/ErrorBoundary';

function BrokenComponent(): React.ReactNode {
  throw new Error('Test render crash');
}

describe('ErrorBoundary', () => {
  const originalConsoleError = console.error;
  beforeEach(() => {
    console.error = jest.fn();
  });
  afterEach(() => {
    console.error = originalConsoleError;
  });

  it('renders children normally when no error occurs', () => {
    const { getByText } = render(
      <ErrorBoundary>
        <Text>Healthy UI</Text>
      </ErrorBoundary>
    );
    expect(getByText('Healthy UI')).toBeTruthy();
  });

  it('renders fallback UI when a child throws', () => {
    const { getByText } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );
    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Test render crash')).toBeTruthy();
    expect(getByText('Reload')).toBeTruthy();
  });
});
