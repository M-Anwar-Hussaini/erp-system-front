// @ts-nocheck
"use client";
// @ts-nocheck
// Asset List Tab - Fixed Assets (IAS 16)
// Shows all assets with search, filter, sort, pagination
import React, { useState } from 'react';
import { Table, Button, Drawer, Input, Space, Tooltip, Switch, Popover, Modal, Tabs, Popconfirm } from 'antd';
import { PlusOutlined,  EditOutlined, QuestionCircleOutlined, FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { useAssets } from '../hook/useAssets';
import AssetEditForm from './AssetEditForm';

export default function AssetList({ onAdd}) {
  const { assets, loading, fetchAssets, updateAsset, updateAssetStatus } = useAssets();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedAssetForEdit, setSelectedAssetForEdit] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Descriptions for each field in expanded row (in Dari, simple for illiterate people)
  const fieldDescriptions = {
    'کد دارایی': 'این کد مخصوص هر دارایی است. مثل: FA-001 برای ماشین آرد در مزار.',
    'نام': 'نام دارایی یا چیز. مثل: ماشین آرد در کارخانه مزار.',
    'نوع': 'نوع دارایی. مثل: ماشین، افزار، موتر.',
    'جای': 'جای دارایی. مثل: کارخانه کابل.',
    'تاریخ خرید': 'تاریخ خرید دارایی. مثل: 2022-01-10.',
    'قیمت': 'قیمت اول دارایی. مثل: 100,000 افغانی.',
    'قیمت‌های مستقیم': 'قیمت‌های مستقیم برای دارایی. مثل: قیمت نصب.',
    'قیمت‌های قرض': 'قیمت‌های قرض برای دارایی. مثل: بهره قرض برای خرید.',
    'استهلاک جمع شده': 'استهلاک جمع شده تا حالا. مثل: 20,000 افغانی.',
    'استهلاک در هر وقت': 'مقدار استهلاک در هر وقت. مثل: 5,000 افغانی در سال.',
    'قیمت فعلی': 'قیمت فعلی دارایی بعد از استهلاک. مثل: 80,000 افغانی.',
    'قیمت دفتری پاک': 'قیمت دفتری پاک (قیمت منهای استهلاک). مثل: 80,000 افغانی.',
    'وضعیت': 'وضعیت فعلی دارایی. مثل: فعال، غیرفعال.',
    'عمر مفید': 'عمر مفید دارایی. مثل: 10 سال.',
    'قیمت باقی‌مانده': 'قیمت باقی‌مانده در آخر عمر. مثل: 10,000 افغانی.',
  };

  // Get unique categories
  const categories = [...new Set(assets.map(asset => asset.category))];

  // Filtered data based on tab and search
  let filtered = assets.filter(
    a =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.assetCode.toLowerCase().includes(search.toLowerCase())
  );

  if (activeTab === 'inactive') {
    filtered = filtered.filter(a => a.status === 'Inactive');
  } else if (activeTab !== 'all') {
    filtered = filtered.filter(a => a.category === activeTab);
  }

  // Tab items
  const tabItems = [
    {
      key: 'all',
      label: 'همه دارایی‌ها',
      children: null, // Will be set below
    },
    ...categories.map(cat => ({
      key: cat,
      label: cat,
      children: null,
    })),
    {
      key: 'inactive',
      label: 'دارایی‌های غیرفعال',
      children: null,
    },
  ];

  // Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filtered.map(asset => ({
      'کد دارایی': asset.assetCode,
      'نام': asset.name,
      'نوع': asset.category,
      'جای': asset.location,
      'تاریخ خرید': asset.purchaseDate,
      'قیمت': asset.cost,
      'قیمت‌های مستقیم': asset.directCosts,
      'قیمت‌های قرض': asset.borrowingCosts,
      'استهلاک جمع شده': asset.accumulatedDepreciation,
      'استهلاک در هر وقت': asset.depreciationPerPeriod,
      'قیمت فعلی': asset.currentValue,
      'قیمت دفتری پاک': asset.netBookValue,
      'وضعیت': asset.status,
      'عمر مفید': asset.usefulLife,
      'قیمت باقی‌مانده': asset.residualValue,
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Assets');
    XLSX.writeFile(workbook, 'assets.xlsx');
  };

  // Export to PDF
  const exportToPDF = () => {
    const htmlContent = `
      <html>
        <head>
          <title>گزارش دارایی‌ها</title>
          <style>
            body { font-family: Arial, sans-serif; direction: rtl; text-align: right; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>گزارش دارایی‌های ثابت</h1>
          <p>تاریخ گزارش: ${new Date().toLocaleDateString('fa-IR')}</p>
          <p>تعداد دارایی‌ها: ${filtered.length}</p>
          <table>
            <thead>
              <tr>
                <th>کد دارایی</th>
                <th>نام</th>
                <th>نوع</th>
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(asset => `
                <tr>
                  <td>${asset.assetCode || '-'}</td>
                  <td>${asset.name || '-'}</td>
                  <td>${asset.category || '-'}</td>
                  <td>${asset.status || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    const newWindow = window.open('', '_blank');
    newWindow.document.write(htmlContent);
    newWindow.document.close();
    // User can print/save as PDF from browser
  };

  // Add all asset fields as key-value pairs for expanded row
  const dataWithDescription = filtered.map(asset => ({
    ...asset,
    expandedDetails: [
      { label: 'کد دارایی', value: asset.assetCode },
      { label: 'نام', value: asset.name },
      { label: 'نوع', value: asset.category },
      { label: 'جای', value: asset.location },
      { label: 'تاریخ خرید', value: asset.purchaseDate },
      { label: 'قیمت', value: asset.cost?.toLocaleString?.() + ' افغانی' },
      { label: 'قیمت‌های مستقیم', value: asset.directCosts ? asset.directCosts.toLocaleString() + ' افغانی' : '-' },
      { label: 'قیمت‌های قرض', value: asset.borrowingCosts ? asset.borrowingCosts.toLocaleString() + ' افغانی' : '-' },
      { label: 'استهلاک جمع شده', value: asset.accumulatedDepreciation?.toLocaleString?.() + ' افغانی' },
      { label: 'استهلاک در هر وقت', value: asset.depreciationPerPeriod ? asset.depreciationPerPeriod.toLocaleString() + ' افغانی' : '-' },
      { label: 'قیمت فعلی', value: asset.currentValue ? asset.currentValue.toLocaleString() + ' افغانی' : '-' },
      { label: 'قیمت دفتری پاک', value: asset.netBookValue?.toLocaleString?.() + ' افغانی' },
      { label: 'وضعیت', value: asset.status },
      { label: 'عمر مفید', value: asset.usefulLife ? asset.usefulLife + ' سال' : '-' },
      { label: 'قیمت باقی‌مانده', value: asset.residualValue ? asset.residualValue.toLocaleString() + ' افغانی' : '-' },
      // Add more fields as needed
    ],
  }));

  // Table columns with Popover for user help
  const columns = [
    
    {
      align:"center",
        title: (
        <Popover content={"کد مخصوص هر دارایی. مثل: FA-001 برای ماشین آرد در مزار."}>
          <span>کد دارایی</span>
        </Popover>
      ),
      dataIndex: 'assetCode',
      sorter: (a, b) => a.assetCode.localeCompare(b.assetCode),
    },
    {
      
        align:"center",
        title: (
        <Popover content={"نام دارایی یا چیز. مثل: ماشین آرد در کارخانه مزار."}>
          <span>نام</span>
        </Popover>
      ),
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      
        align:"center",
        title: (
        <Popover content={"نوع دارایی. مثل: ماشین، افزار، موتر."}>
          <span>نوع</span>
        </Popover>
      ),
      dataIndex: 'category',
      sorter: (a, b) => a.category.localeCompare(b.category),
    },
    
    {
        align:"center",
        title: (
        <Popover content={"وضعیت فعلی دارایی. مثل: فعال، غیرفعال."}>
          <span>وضعیت</span>
        </Popover>
      ),
      dataIndex: 'status',
      filters: [
        { text: 'فعال', value: 'Active' },
        { text: 'غیرفعال', value: 'Inactive' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      align: "center",
      title: 'عملیات',
      render: ( record) => (
        <Space>
          <Tooltip title="دارایی را ویرایش کن">
            <Button
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedAssetForEdit(record);
                setIsEditModalOpen(true);
              }}
              size="small"
            />
          </Tooltip>
          <Tooltip title="وضعیت فعال را تغییر بده">
            <Popconfirm
              title="آیا مطمئن هستید که وضعیت را تغییر دهید؟"
              description={record.status === 'Active' ? "این دارایی غیرفعال خواهد شد." : "این دارایی فعال خواهد شد."}
              icon={<QuestionCircleOutlined style={{ color: 'red' }} />}
              onConfirm={async () => {
                const newStatus = record.status === 'Active' ? 'Inactive' : 'Active';
                try {
                  await updateAssetStatus(record.id, newStatus);
                } catch (e) {
                  console.error('Error updating status', e);
                }
              }}
              okText="بله"
              cancelText="نه"
            >
              <Switch
                checked={record.status === 'Active'}
                size="small"
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="rounded-lg ">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
        <Space>
          <Popover content={"کلیک کن برای اضافه کردن دارایی جدید. مثل: اضافه کردن ژنراتور دیزل خریداری شده برای کابل."}>
            <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
              دارایی اضافه کن
            </Button>
          </Popover>
          <Button icon={<FileExcelOutlined />} onClick={exportToExcel}>
            گزارش Excel
          </Button>
          <Button icon={<FilePdfOutlined />} onClick={exportToPDF}>
            گزارش PDF
          </Button>
         
        </Space>
        <Input.Search
          placeholder="جستجو به نام یا کد"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type='card'
        items={tabItems.map(item => ({
          ...item,
          children: (
            <Table
              columns={columns}
              dataSource={dataWithDescription}
              loading={loading}
              rowKey="assetCode"
              pagination={false}
              bordered
              size="small"
              expandable={{
                expandedRowRender: record => (
                  <div className="">
                    <Table
                      columns={[
                        {
                          align: "center",
                          title: 'فیلد',
                          dataIndex: 'label',
                          key: 'label',
                          width: 150,
                          className: 'font-semibold bg-gray-50',
                          render: (text) => (
                            <Popover content={fieldDescriptions[text] || 'توضیحی موجود نیست.'}>
                              <span style={{ cursor: 'pointer' }}>{text}</span>
                            </Popover>
                          ),
                        },
                        {align:"center",     title: 'مقدار', dataIndex: 'value', key: 'value', render: v => v || '-', width: 200 },
                      ]}
                      dataSource={record.expandedDetails}
                      pagination={false}
                      bordered
                      size="small"
                      rowKey={row => row.label}
                    />
                  </div>
                ),
                rowExpandable: record => Array.isArray(record.expandedDetails) && record.expandedDetails.length > 0,
              }}
            />
          ),
        }))}
      />
      <Modal
        title="ویرایش دارایی"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={800}
      >
        {selectedAssetForEdit && (
          <AssetEditForm
            initialValues={selectedAssetForEdit}
            onFinish={async (values) => {
              try {
                await updateAsset(selectedAssetForEdit.id, values);
                setIsEditModalOpen(false);
                fetchAssets(); // Refresh the list
              } catch (e) {
                console.error('Error updating asset', e);
              }
            }}
            loading={loading}
            formId="edit-asset-form"
            existingAssetCodes={assets.map(a => a.assetCode)}
          />
        )}
      </Modal>
      <Drawer
        title="دارایی‌ها را فیلتر کن"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement="right"
      >
        {/* Filter Drawer UI - can add more filters here */}
        <p>فیلتر به نوع، جای، وضعیت و غیره.</p>
      </Drawer>
    </div>
  );
}
