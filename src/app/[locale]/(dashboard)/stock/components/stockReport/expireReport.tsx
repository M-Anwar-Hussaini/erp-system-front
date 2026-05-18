// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import { Table, Tag, Input, Select, Row, Col, Typography, Card, Divider } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title } = Typography;

const ExpiredAndNearExpiryReport = () => {
  const initialData = [
    { key: 1, sku: 'PRD-MILK01', name: 'Fresh Milk 1L', stock: 10, expirationDate: '2026-01-15', category: 'Dairy' },
    { key: 2, sku: 'PRD-BREAD01', name: 'Whole Grain Bread', stock: 0, expirationDate: '2026-02-01', category: 'Bakery' },
    { key: 3, sku: 'PRD-JUICE01', name: 'Orange Juice 500ml', stock: 5, expirationDate: '2025-12-20', category: 'Beverages' },
    { key: 4, sku: 'PRD-MILK02', name: 'Fresh Milk 2L', stock: 12, expirationDate: '2026-03-05', category: 'Dairy' },
    { key: 5, sku: 'PRD-BREAD02', name: 'Rye Bread', stock: 5, expirationDate: '2026-02-28', category: 'Bakery' },
  ];

  const [data] = useState(initialData);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(null);
  const [nearExpiryDays, setNearExpiryDays] = useState(20);

  const today = dayjs();

  // محصولات منقضی شده
  const expiredProducts = useMemo(() => 
    data.filter(item => dayjs(item.expirationDate).isBefore(today))
        .filter(item => (!search || item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase())))
        .filter(item => !category || item.category === category)
  , [data, search, category, today]);

  // محصولات نزدیک انقضا
  const nearExpiryProducts = useMemo(() => 
    data.filter(item => {
      const diff = dayjs(item.expirationDate).diff(today, 'day');
      return diff >= 0 && diff <= nearExpiryDays;
    })
    .filter(item => (!search || item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase())))
    .filter(item => !category || item.category === category)
  , [data, search, category, nearExpiryDays, today]);

  // فقط ستون‌های ضروری
  const expiredColumns = [
    {align:"center", title: 'SKU', dataIndex: 'sku' },
    {align:"center", title: 'Name', dataIndex: 'name' },
    {align:"center", title: 'Stock', dataIndex: 'stock', render: v => v > 0 ? <Tag color="red">{v}</Tag> : <Tag color="green">0</Tag> },
    {align:"center", title: 'Days Past', render: (_, r) => dayjs().diff(dayjs(r.expirationDate), 'day') }
  ];

  const nearExpiryColumns = [
    {align:"center", title: 'SKU', dataIndex: 'sku' },
    {align:"center", title: 'Name', dataIndex: 'name' },
    {align:"center", title: 'Stock', dataIndex: 'stock', render: v => v > 0 ? <Tag color="gold">{v}</Tag> : <Tag color="green">0</Tag> },
    {align:"center", title: 'Days Left', render: (_, r) => dayjs(r.expirationDate).diff(dayjs(), 'day') }
  ];

  return (
    <div  style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }} className='my-5' >
      <Card style={{ flex: 1, minWidth: 250, padding: 1 }} title="محصولات منقضی شده">
        <Table
          size="small"
          columns={expiredColumns}
          dataSource={expiredProducts}
          pagination={false}
          bordered
        />
      </Card>

      <Card style={{ flex: 1, minWidth: 250, padding: 1 }} title="محصولات نزدیک انقضا">
        <Table
          size="small"
          columns={nearExpiryColumns}
          dataSource={nearExpiryProducts}
          pagination={false}
          bordered
        />
      </Card>
    </div>
  );
};

export default ExpiredAndNearExpiryReport;
