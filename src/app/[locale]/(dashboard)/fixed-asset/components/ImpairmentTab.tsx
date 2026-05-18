// @ts-nocheck
"use client";
// @ts-nocheck
// Impairment Management Page - Fixed Assets (IAS 36)
// Manage asset impairments with simple calculations and history
import React, { useState, useEffect } from 'react';
import { Card, Form, Select, InputNumber, Button, Table, Popover, message } from 'antd';
import { QuestionCircleOutlined } from '@ant-design/icons';

const { Option } = Select;

// Mock data
const mockAssets = [
  { id: '1', name: 'Flour Machine' },
  { id: '2', name: 'Diesel Generator' },
];

let mockImpairments = [
  {
    id: '1',
    assetId: '1',
    carryingAmount: 700,
    recoverableAmount: 600,
    impairmentLoss: 100,
    date: '2023-10-01',
  },
];

let nextImpairmentId = 2;

// Mock API functions
const fetchAssets = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockAssets), 500);
  });
};

const createImpairment = async (impairment) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newImpairment = { ...impairment, id: String(nextImpairmentId++) };
      mockImpairments.push(newImpairment);
      resolve(newImpairment);
    }, 500);
  });
};

const fetchImpairments = async (page = 1, pageSize = 10, filters = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredData = mockImpairments;

      // Apply filters
      if (filters.assetId) {
        filteredData = filteredData.filter(imp => imp.assetId === filters.assetId);
      }
      if (filters.date) {
        filteredData = filteredData.filter(imp => imp.date === filters.date);
      }
      if (filters.minLoss !== undefined) {
        filteredData = filteredData.filter(imp => imp.impairmentLoss >= filters.minLoss);
      }
      if (filters.maxLoss !== undefined) {
        filteredData = filteredData.filter(imp => imp.impairmentLoss <= filters.maxLoss);
      }

      const total = filteredData.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const data = filteredData.slice(start, end);

      resolve({ data, total });
    }, 500);
  });
};

export default function ImpairmentTab() {
  const [assets, setAssets] = useState([]);
  const [impairments, setImpairments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({});

  // Form state
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [carryingAmount, setCarryingAmount] = useState(null);
  const [recoverableAmount, setRecoverableAmount] = useState(null);
  const [impairmentLoss, setImpairmentLoss] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async (page = currentPage, size = pageSize, filter = filters) => {
    setLoading(true);
    try {
      const [assetsData, impairmentsResult] = await Promise.all([
        fetchAssets(),
        fetchImpairments(page, size, filter)
      ]);
      setAssets(assetsData);
      setImpairments(impairmentsResult.data);
      setTotal(impairmentsResult.total);
      setCurrentPage(page);
      setPageSize(size);
      setFilters(filter);
    } catch (error) {
      message.error('خطا در بارگذاری داده‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page, size) => {
    loadData(page, size);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    loadData(1, pageSize, newFilters); // Reset to page 1
  };

  const handleSubmit = async () => {
    if (!selectedAsset || carryingAmount === null || recoverableAmount === null) {
      message.error('لطفاً تمام فیلدها را پر کنید');
      return;
    }
    if (recoverableAmount > carryingAmount) {
      message.error('مقدار قابل بازیابی نمی‌تواند بیشتر از مقدار دفتری باشد');
      return;
    }

    setLoading(true);
    try {
      const newImpairment = {
        assetId: selectedAsset,
        carryingAmount,
        recoverableAmount,
        impairmentLoss,
        date: new Date().toISOString().split('T')[0],
      };
      await createImpairment(newImpairment);
      await loadData(); // Refresh data
      form.resetFields();
      setSelectedAsset(null);
      setCarryingAmount(null);
      setRecoverableAmount(null);
      setImpairmentLoss(0);
      message.success('ضایعات دارایی با موفقیت ثبت شد');
    } catch (error) {
      message.error('خطا در ثبت ضایعات');
    } finally {
      setLoading(false);
    }
  };

  // Table columns
  const columns = [
    {
      title: 'نام دارایی',
      dataIndex: 'assetName',
      key: 'assetName',
    },
    {
      title: 'مقدار دفتری',
      dataIndex: 'carryingAmount',
      key: 'carryingAmount',
      render: (value) => `${value?.toLocaleString()} افغانی`,
    },
    {
      title: 'مقدار قابل بازیابی',
      dataIndex: 'recoverableAmount',
      key: 'recoverableAmount',
      render: (value) => `${value?.toLocaleString()} افغانی`,
    },
    {
      title: 'ضایعات',
      dataIndex: 'impairmentLoss',
      key: 'impairmentLoss',
      render: (value) => `${value?.toLocaleString()} افغانی`,
    },
    {
      title: 'تاریخ',
      dataIndex: 'date',
      key: 'date',
    },
  ];

  // Prepare table data
  const tableData = impairments.map(imp => ({
    ...imp,
    assetName: assets.find(a => a.id === imp.assetId)?.name || 'نامشخص',
  }));

  return (
    <div className="">
      <Card title="مدیریت ضایعات دارایی‌ها" className=" mx-auto">
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Form.Item
              label={
                <span style={{ minWidth: '150px', display: 'inline-block' }}>
                  دارایی را انتخاب کن{' '}
                  <Popover
                    content="دارایی‌ای که می‌خواهید ضایعات آن را بررسی کنید انتخاب کنید. مثل: ماشین آرد یا ژنراتور."
                  >
                    <QuestionCircleOutlined style={{ color: 'blue' }} />
                  </Popover>
                </span>
              }
              rules={[{ required: true, message: 'انتخاب دارایی اجباری است' }]}
            >
              <Select
                placeholder="دارایی را انتخاب کنید"
                value={selectedAsset}
                onChange={setSelectedAsset}
                loading={loading}
                
              >
                {assets.map(asset => (
                  <Option key={asset.id} value={asset.id}>
                    {asset.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
            
              label={
                <span className='' style={{ minWidth: '150px', display: 'inline-block' }}>
                  مقدار دفتری{' '}
                  <Popover
                  
                    content="مقدار دفتری یعنی ارزش فعلی یک دارایی در حسابداری؛ مثلاً اگر یک موتر را به 1000 بخریم و 300 از ارزش آن کم شود، مقدار دفتری آن 700 است."
                  >
                    <QuestionCircleOutlined style={{ color: 'blue' }} />
                  </Popover>
                </span>
              }
              rules={[{ required: true, message: 'مقدار دفتری اجباری است' }]}
            >
              <InputNumber
                placeholder="مثال: ۷۰۰"
                min={0}
                value={carryingAmount}
                onChange={setCarryingAmount}
                className="w-full"
                
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>

            <Form.Item
              label={
                <span style={{ minWidth: '150px', display: 'inline-block' }}>
                  مقدار قابل بازیابی{' '}
                  <Popover
                    content="این مقدار چقدر دارایی امروز ارزش دارد اگر بفروشید یا استفاده کنید. مثال: اگر می‌توانید به قیمت ۵۰۰ بفروشید، یا ۶۰۰ از استفاده کسب کنید، از ۶۰۰ استفاده کنید."
                  >
                    <QuestionCircleOutlined style={{ color: 'blue' }} />
                  </Popover>
                </span>
              }
              rules={[{ required: true, message: 'مقدار قابل بازیابی اجباری است' }]}
            >
              <InputNumber
                placeholder="مثال: ۶۰۰"
                min={0}
                value={recoverableAmount}
                onChange={setRecoverableAmount}
                className="w-full"
                
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>

            <Form.Item
              label={
                <span style={{ minWidth: '150px', display: 'inline-block' }}>
                  ضایعات{' '}
                  <Popover
                    content="اگر ارزش دارایی کمتر از قبل شده، این ضرر را نشان می‌دهد. مثال: ۷۰۰ - ۶۰۰ = ۱۰۰ ضرر."
                  >
                    <QuestionCircleOutlined style={{ color: 'blue' }} />
                  </Popover>
                </span>
              }
            >
              <InputNumber
                value={impairmentLoss}
                readOnly
                className="w-full"
                
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              />
            </Form.Item>

          <Form.Item className='relative top-5'>
            <Button type="primary" htmlType="submit" loading={loading} className="w-full md:w-auto">
              ضایعات را ثبت کن
            </Button>
          </Form.Item>
          </div>
        </Form>

        <div className="mt-0">
          <h3 className="text-lg font-semibold mb-4">تاریخچه ضایعات</h3>
          
          {/* Filter Form */}
          <Card className="my-4">
            <Form layout="inline" onFinish={handleFilterChange}>
              <Form.Item label="دارایی">
                <Select
                  placeholder="انتخاب دارایی"
                  style={{ width: 150 }}
                  allowClear
                  onChange={(value) => setFilters(prev => ({ ...prev, assetId: value }))}
                >
                  {assets.map(asset => (
                    <Option key={asset.id} value={asset.id}>
                      {asset.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item label="حداقل ضایعات">
                <InputNumber
                  min={0}
                  onChange={(value) => setFilters(prev => ({ ...prev, minLoss: value }))}
                  style={{ width: 120 }}
                />
              </Form.Item>
              <Form.Item label="حداکثر ضایعات">
                <InputNumber
                  min={0}
                  onChange={(value) => setFilters(prev => ({ ...prev, maxLoss: value }))}
                  style={{ width: 120 }}
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  فیلتر
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Table
          className='mt-4'
            columns={columns}
            dataSource={tableData}
            rowKey="id"
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize,
              total,
              onChange: handlePageChange,
              showSizeChanger: true,
              pageSizeOptions: ['5', '10', '20'],
            }}
            bordered
            size='small'
          />
        </div>
      </Card>
    </div>
  );
}
