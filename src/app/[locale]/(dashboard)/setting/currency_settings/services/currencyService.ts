// @ts-nocheck
// currencyService.js
// Handles API calls for currency settings

// Fetch currency history
export const fetchCurrencyHistory = async () => {
  try {
    const response = await fetch('/api/currency-history');
    if (!response.ok) {
      throw new Error('Failed to fetch currency history');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching currency history:', error);
    throw error;
  }
};

// Update currency active status
export const updateCurrencyStatus = async (code, isActive) => {
  try {
    const response = await fetch(`/api/currencies/${code}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isActive }),
    });
    if (!response.ok) {
      throw new Error('Failed to update currency status');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating currency status:', error);
    throw error;
  }
};

// Update currency rates
export const updateCurrencyRates = async (rates) => {
  try {
    const response = await fetch('/api/currency-rates', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rates }),
    });
    if (!response.ok) {
      throw new Error('Failed to update currency rates');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating currency rates:', error);
    throw error;
  }
};

// Update base currency
export const updateBaseCurrency = async (baseCurrency) => {
  try {
    const response = await fetch('/api/base-currency', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ baseCurrency }),
    });
    if (!response.ok) {
      throw new Error('Failed to update base currency');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating base currency:', error);
    throw error;
  }
};