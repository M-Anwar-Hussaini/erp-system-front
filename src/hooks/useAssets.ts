// @ts-nocheck
// src/hook/useAssets.js
// Custom hook for Fixed Assets state management

import { useState, useEffect, useCallback } from 'react';
import { getAssets, createAsset, updateAsset, deleteAsset, getDepreciationSchedule, getAssetById } from '../app/shareholders/services/api/assets.js';

export const useAssets = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all assets
  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAssets();
      setAssets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add new asset
  const addAsset = useCallback(async (assetData) => {
    try {
      setError(null);
      const newAsset = await createAsset(assetData);
      setAssets(prev => [...prev, newAsset]);
      return newAsset;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Update existing asset
  const updateAsset = useCallback(async (id, assetData) => {
    try {
      setError(null);
      const updatedAsset = await updateAsset(id, assetData);
      setAssets(prev => prev.map(asset =>
        asset.id === id ? updatedAsset : asset
      ));
      return updatedAsset;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Get single asset by ID
  const getAssetById = useCallback(async (id) => {
    try {
      setError(null);
      return await getAssetById(id);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Remove asset by ID
  const removeAsset = useCallback(async (id) => {
    try {
      setError(null);
      await deleteAsset(id);
      setAssets(prev => prev.filter(asset => asset.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Get depreciation schedule for an asset
  const getSchedule = useCallback(async (assetId) => {
    try {
      setError(null);
      return await getDepreciationSchedule(assetId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Calculate current book value for an asset
  const calculateBookValue = useCallback((asset) => {
    // Simple calculation - in production, this might come from API
    const { purchaseCost, residualValue, usefulLife, depreciationMethod, purchaseDate } = asset;
    const yearsElapsed = Math.floor((new Date() - new Date(purchaseDate)) / (365.25 * 24 * 60 * 60 * 1000));

    if (yearsElapsed <= 0) return purchaseCost;
    if (yearsElapsed >= usefulLife) return residualValue;

    let bookValue = purchaseCost;
    let accumulatedDep = 0;

    for (let year = 1; year <= yearsElapsed; year++) {
      let dep = 0;
      if (depreciationMethod === 'SLM') {
        dep = (purchaseCost - residualValue) / usefulLife;
      } else if (depreciationMethod === 'RBM') {
        const rate = 1 - Math.pow(residualValue / purchaseCost, 1 / usefulLife);
        dep = bookValue * rate;
      }

      if (bookValue - dep < residualValue) {
        dep = bookValue - residualValue;
      }

      accumulatedDep += dep;
      bookValue -= dep;
    }

    return Math.round(bookValue * 100) / 100;
  }, []);

  // Get dashboard statistics
  const getDashboardStats = useCallback(() => {
    const activeAssets = assets.filter(asset => asset.status === 'Active');
    const totalAssetValue = activeAssets.reduce((sum, asset) => sum + asset.purchaseCost, 0);
    const totalBookValue = activeAssets.reduce((sum, asset) => sum + calculateBookValue(asset), 0);
    const totalDepreciation = totalAssetValue - totalBookValue;

    return {
      totalAssetValue: Math.round(totalAssetValue * 100) / 100,
      totalDepreciation: Math.round(totalDepreciation * 100) / 100,
      netBookValue: Math.round(totalBookValue * 100) / 100,
      activeAssetsCount: activeAssets.length
    };
  }, [assets, calculateBookValue]);

  // Load assets on mount
  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  return {
    assets,
    loading,
    error,
    fetchAssets,
    addAsset,
    updateAsset,
    removeAsset,
    getAssetById,
    getSchedule,
    calculateBookValue,
    getDashboardStats
  };
};