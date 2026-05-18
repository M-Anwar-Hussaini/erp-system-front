// @ts-nocheck
"use client";
// @ts-nocheck
// Fixed Assets Main Page - Manufacturing ERP (IAS 16, IAS 36, IAS 23)
// ACCA-compliant, Afghan examples, user-friendly
import React, { useState } from 'react';
import { Tabs, Popover } from 'antd';
import { useRouter } from 'next/navigation';
import AssetList from './components/AssetList';
import ImpairmentTab from './components/ImpairmentTab';
import MaintenanceTab from './components/MaintenanceTab';
import AccountingEntriesTab from './components/AccountingEntriesTab';

export default function FixedAssetPage() {
  const router = useRouter();
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Handle add asset - redirect to add page
  const handleAdd = () => {
    router.push('/fixed-asset/add');
  };

  // Handle edit asset - redirect to edit page
  const handleEdit = (asset) => {
    setSelectedAsset(asset);
    router.push(`/fixed-asset/edit/${asset.id}`);
  };

  // Tab items with IDs for Tour steps
  const items = [
    {
      key: 'list',
      label: (
        <Popover content="لیست دارایی‌های ثابت: نمایش، اضافه کردن و ویرایش دارایی‌ها در سیستم ERP">
          Asset List
        </Popover>
      ),
      children: (
        <div id="asset-list-table">
          <AssetList
            onAdd={handleAdd}
            onSelectAsset={handleEdit}
            selectedAsset={selectedAsset}
          />
        </div>
      ),
    },
    {
      key: 'impairment',
      label: (
        <Popover content="کاهش ارزش: بررسی و اعمال کاهش ارزش دارایی‌ها در صورت نیاز به منظور انطباق با IAS 36">
          Impairment
        </Popover>
      ),
      children: (
        <div id="impairment-section">
          <ImpairmentTab asset={selectedAsset} />
        </div>
      ),
    },
    {
      key: 'maintenance',
      label: (
        <Popover content="تعمیر و نگهداری: مدیریت برنامه‌های تعمیر و نگهداری دارایی‌ها برای حفظ ارزش و کارایی">
          Maintenance
        </Popover>
      ),
      children: (
        <div id="maintenance-section">
          <MaintenanceTab assetId={selectedAsset?.assetCode} asset={selectedAsset} />
        </div>
      ),
    },
    {
      key: 'accounting',
      label: (
        <Popover content="ورودی‌های حسابداری: نمایش و مدیریت ورودی‌های حسابداری مربوط به دارایی‌ها">
          Accounting Entries
        </Popover>
      ),
      children: (
        <div id="accounting-section">
          <AccountingEntriesTab asset={selectedAsset} />
        </div>
      ),
    },
  ];

  return (
      <div className="p-4 ">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-4 text-blue-600">Fixed Assets</h1>
          <Tabs
            defaultActiveKey="list"
            items={items}
            tabPosition="right"
            type="line"
          />
        </div>
      </div>
  );
}
