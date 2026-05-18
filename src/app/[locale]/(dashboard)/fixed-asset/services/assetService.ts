// @ts-nocheck
// Asset API service functions for Fixed Assets module
// ACCA-compliant, ready for backend integration
import { generateNextAssetCode } from './assetCode';

const mockAssets = [
  {
    id: 1,
    assetCode: 'FA-001',
    name: 'Flour Machine',
    category: 'Machinery',
    location: 'Mazar',
    purchaseDate: '2022-01-10',
    cost: 100000,
    accumulatedDepreciation: 20000,
    netBookValue: 80000,
    status: 'Active',
  },
  {
    id: 2,
    assetCode: 'FA-002',
    name: 'Diesel Generator',
    category: 'Equipment',
    location: 'Kabul',
    purchaseDate: '2021-05-15',
    cost: 50000,
    accumulatedDepreciation: 15000,
    netBookValue: 35000,
    status: 'Active',
  },
];

let nextAssetId = 3;

const withDelay = (value) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(value), 150);
  });

const clone = (value) => JSON.parse(JSON.stringify(value));

const buildAssetRecord = (asset, fallback = {}) => {
  const cost = Number(asset.cost ?? fallback.cost ?? 0);
  const accumulatedDepreciation = Number(
    asset.accumulatedDepreciation ?? fallback.accumulatedDepreciation ?? 0
  );

  return {
    ...fallback,
    ...asset,
    cost,
    accumulatedDepreciation,
    netBookValue:
      asset.netBookValue ??
      fallback.netBookValue ??
      Math.max(cost - accumulatedDepreciation, 0),
    status: asset.status ?? fallback.status ?? 'Active',
  };
};

export async function getAssets() {
  // Fetch asset list from backend
  try {
    return await withDelay(clone(mockAssets));
  } catch (error) {
    // Error handling
    throw new Error('Failed to fetch assets');
  }
}

export async function getAssetById(id) {
  try {
    const asset = mockAssets.find((item) => String(item.id) === String(id));

    if (!asset) {
      throw new Error('Asset not found');
    }

    return await withDelay(clone(asset));
  } catch (error) {
    throw new Error('Failed to fetch asset');
  }
}

export async function createAsset(asset) {
  // Create new asset in backend
  try {
    const newAsset = buildAssetRecord({
      ...asset,
      id: nextAssetId++,
      assetCode:
        asset.assetCode ||
        generateNextAssetCode(mockAssets.map((item) => item.assetCode)),
    });

    mockAssets.unshift(newAsset);

    return await withDelay(clone(newAsset));
  } catch (error) {
    throw new Error('Failed to create asset');
  }
}

export async function updateAsset(id, asset) {
  // Update asset in backend
  try {
    const assetIndex = mockAssets.findIndex((item) => String(item.id) === String(id));

    if (assetIndex === -1) {
      throw new Error('Asset not found');
    }

    const updatedAsset = buildAssetRecord(asset, mockAssets[assetIndex]);
    mockAssets[assetIndex] = updatedAsset;

    return await withDelay(clone(updatedAsset));
  } catch (error) {
    throw new Error('Failed to update asset');
  }
}

export async function deleteAsset(id) {
  // Delete asset in backend
  try {
    const assetIndex = mockAssets.findIndex((item) => String(item.id) === String(id));

    if (assetIndex === -1) {
      throw new Error('Asset not found');
    }

    mockAssets.splice(assetIndex, 1);

    return await withDelay({ success: true });
  } catch (error) {
    throw new Error('Failed to delete asset');
  }
}
