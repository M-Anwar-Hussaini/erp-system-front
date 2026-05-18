// @ts-nocheck
"use client";
// @ts-nocheck
// Custom hook for managing assets (list, CRUD, loading)
import { useState, useEffect } from 'react';
import {
  getAssets,
  getAssetById as getAssetByIdService,
  createAsset,
  updateAsset as updateAssetService,
  deleteAsset,
} from '../services/assetService';

export function useAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch asset list
  const fetchAssets = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAssets();
      setAssets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add asset
  const addAsset = async (asset) => {
    setLoading(true);
    setError(null);
    try {
      const createdAsset = await createAsset(asset);
      setAssets(prev => [createdAsset, ...prev]);
      return createdAsset;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update asset
  const updateAsset = async (id, asset) => {
    setLoading(true);
    setError(null);
    try {
      const updatedAsset = await updateAssetService(id, asset);
      setAssets(prev => prev.map((item) => (
        String(item.id) === String(id) ? updatedAsset : item
      )));
      return updatedAsset;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAssetById = async (id) => {
    setError(null);
    try {
      return await getAssetByIdService(id);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update asset status
  const updateAssetStatus = async (id, status) => {
    setLoading(true);
    setError(null);
    try {
      const updatedAsset = await updateAssetService(id, { status });
      setAssets(prev => prev.map((item) => (
        String(item.id) === String(id) ? updatedAsset : item
      )));
      return updatedAsset;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return {
    assets,
    loading,
    error,
    fetchAssets,
    addAsset,
    updateAsset,
    updateAssetStatus,
    editAsset: updateAsset,
    getAssetById,
  };
}
