import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeaderSearch } from '../../components/HeaderSearch';

describe('HeaderSearch Component', () => {
  const baseProps = {
    isSearchExpanded: false,
    setIsSearchExpanded: vi.fn(),
    searchQuery: '',
    setSearchQuery: vi.fn(),
    searchResults: [],
    setSearchResults: vi.fn(),
    handleSelectCity: vi.fn(),
    handleCurrentLocation: vi.fn(),
    handleRefresh: vi.fn(),
    isRefreshing: false,
    setShowSettings: vi.fn(),
    selectedDate: null,
    setSelectedDate: vi.fn(),
    language: 'en',
  };

  it('toggles date picker when calendar icon is clicked', () => {
    render(<HeaderSearch {...baseProps} />);

    expect(screen.queryByText('Select Date')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('calendar-button'));
    expect(screen.getByText('Select Date')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByText('Select Date')).not.toBeInTheDocument();
  });

  it('calls handlers when header toolbar buttons are clicked', () => {
    const setIsSearchExpanded = vi.fn();
    const handleCurrentLocation = vi.fn();
    const handleRefresh = vi.fn();
    const setShowSettings = vi.fn();

    render(
      <HeaderSearch
        {...baseProps}
        setIsSearchExpanded={setIsSearchExpanded}
        handleCurrentLocation={handleCurrentLocation}
        handleRefresh={handleRefresh}
        setShowSettings={setShowSettings}
      />
    );

    fireEvent.click(screen.getByTestId('search-button'));
    expect(setIsSearchExpanded).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByTestId('location-button'));
    expect(handleCurrentLocation).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('refresh-button'));
    expect(handleRefresh).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('settings-button'));
    expect(setShowSettings).toHaveBeenCalledWith(true);
  });

  it('supports saving, selecting, and removing favorite cities', () => {
    const onToggleSaveCity = vi.fn();
    const onSelectSavedCity = vi.fn();
    const onRemoveSavedCity = vi.fn();
    const savedCities = [{ name: 'Amsterdam', lat: 52.37, lon: 4.89 }];

    render(
      <HeaderSearch
        {...baseProps}
        cityName="Berlin"
        savedCities={savedCities}
        isCurrentCitySaved={false}
        onToggleSaveCity={onToggleSaveCity}
        onSelectSavedCity={onSelectSavedCity}
        onRemoveSavedCity={onRemoveSavedCity}
      />
    );

    fireEvent.click(screen.getByTestId('save-city-button'));
    expect(onToggleSaveCity).toHaveBeenCalled();

    fireEvent.click(screen.getByText('Amsterdam'));
    expect(onSelectSavedCity).toHaveBeenCalledWith(savedCities[0]);

    fireEvent.click(screen.getByTestId('remove-saved-city-Amsterdam'));
    expect(onRemoveSavedCity).toHaveBeenCalledWith(savedCities[0]);
  });
});
