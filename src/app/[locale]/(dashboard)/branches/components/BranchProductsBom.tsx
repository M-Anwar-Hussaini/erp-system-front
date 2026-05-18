// @ts-nocheck
'use client';
// @ts-nocheck

import { Card, Tabs, Table } from 'antd';
import { AppstoreOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { MOCK_PRODUCTS_LIST, MOCK_BOM_ROWS } from '../data/mockBranchDetail';

export default function BranchProductsBom({ branchId }) {
  const products = (MOCK_PRODUCTS_LIST || []).filter((p) => p.branchId === branchId);
  const bomRows = (MOCK_BOM_ROWS || []).filter((b) => b.branchId === branchId);

  const productColumns = [
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Category', dataIndex: 'category', key: 'category' },
    { title: 'BOM Version', dataIndex: 'bomVersion', key: 'bomVersion' },
  ];

  const bomColumns = [
    { title: 'BOM Version', dataIndex: 'bomVersion', key: 'bomVersion' },
    { title: 'Product', dataIndex: 'productName', key: 'productName' },
    { title: 'Component', dataIndex: 'component', key: 'component' },
    { title: 'Quantity', dataIndex: 'quantity', key: 'quantity' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit' },
  ];

  return (
    <Card size="small">
      <Tabs
        items={[
          {
            key: 'products',
            label: (
              <span className="flex items-center gap-2">
                <AppstoreOutlined /> Products
              </span>
            ),
            children: (
              <Table
                size="small"
                dataSource={products}
                rowKey="id"
                columns={productColumns}
                pagination={{ pageSize: 5, showSizeChanger: true }}
              />
            ),
          },
          {
            key: 'bom',
            label: (
              <span className="flex items-center gap-2">
                <UnorderedListOutlined /> BOM
              </span>
            ),
            children: (
              <Table
                size="small"
                dataSource={bomRows}
                rowKey="id"
                columns={bomColumns}
                pagination={{ pageSize: 5, showSizeChanger: true }}
              />
            ),
          },
        ]}
      />
    </Card>
  );
}
