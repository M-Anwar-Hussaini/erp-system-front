// @ts-nocheck
"use client";
// @ts-nocheck
// Add Asset Page
import React, { useMemo } from 'react';
import { Button, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import AssetAddForm from '../components/AssetAddForm';
import { useAssets } from '../hook/useAssets';

export default function AddAssetPage() {
  const router = useRouter();
  const { assets, addAsset, loading } = useAssets();

  const existingAssetCodes = useMemo(() => {
    return assets.map((item) => item.assetCode).filter(Boolean);
  }, [assets]);

  const handleSave = async (values) => {
    try {
      await addAsset(values);
      message.success('دارایی اضافه شد');
    } catch (e) {
      message.error('خطا در اضافه کردن دارایی');
    }
  };

  return (
    <div style={{ 
      Height: '100vh', 
      display: 'flex', 
      flexDirection: 'column' 
    }}>
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        margin: '0 auto',
        width: '100%'
        
      }}>
        <div style={{ margin: '24px' }} className='flex gap-3 justify-between'>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
            style={{ marginBottom: 16 }}
            size="large"
          >
            بازگشت
          </Button>
          <p style={{ 
              margin: '8px 0 0 0', 
              color: '#6b7280', 
              fontSize: '16px' 
          }}>
            اطلاعات دارایی جدید را وارد کنید
          </p>
              <h1 style={{ 
                margin: 0, 
                fontSize: '28px', 
                fontWeight: '600', 
                color: '#1f2937',
                lineHeight: '1.2'
              }}>
                اضافه کردن دارایی جدید
              </h1>
        </div>
        
        <div style={{ 
          flex: 1, 
          overflow: 'hidden',
          display: 'flex',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          flexDirection: 'column'
        }}>
          <AssetAddForm
            onFinish={handleSave}
            loading={loading}
            formId="add-asset-form"
            existingAssetCodes={existingAssetCodes}
          />
        </div>
      </div>
    </div>
  );
}
