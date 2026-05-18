// @ts-nocheck
'use client';
// @ts-nocheck

import { Card, Table, Button, InputNumber, Select } from 'antd';
import { SwapOutlined, SettingOutlined } from '@ant-design/icons';

const MOCK_STOCK = [
  { sku: 'RAW-001', name: 'Raw Material A', qty: 450, min: 100, max: 500 },
  { sku: 'FG-001', name: 'Finished Good X', qty: 120, min: 50, max: 200 },
];

export default function InventoryControls() {
  return (
    <div className="space-y-4">
      <Card size="small" title="Stock overview (this branch)">
        <Table
          size="small"
          dataSource={MOCK_STOCK}
          rowKey="sku"
          columns={[
            { title: 'SKU', dataIndex: 'sku', key: 'sku' },
            { title: 'Name', dataIndex: 'name', key: 'name' },
            { title: 'Quantity', dataIndex: 'qty', key: 'qty' },
            { title: 'Min', dataIndex: 'min', key: 'min' },
            { title: 'Max', dataIndex: 'max', key: 'max' },
          ]}
          pagination={false}
        />
      </Card>
      <Card size="small" title="Transfer stock between branches">
        <p className="text-gray-500 text-sm mb-2">Requires approval when configured.</p>
        <Button icon={<SwapOutlined />}>New transfer</Button>
      </Card>
      <Card size="small" title="Reorder rules (min/max per branch)">
        <Table
          size="small"
          dataSource={MOCK_STOCK}
          rowKey="sku"
          columns={[
            { title: 'SKU', dataIndex: 'sku', key: 'sku' },
            { title: 'Min', dataIndex: 'min', key: 'min' },
            { title: 'Max', dataIndex: 'max', key: 'max' },
            { title: 'Action', key: 'action', render: () => <Button type="link" size="small" icon={<SettingOutlined />}>Edit</Button> },
          ]}
          pagination={false}
        />
      </Card>
      <Card size="small" title="Supplier assignments">
        <p className="text-gray-500 text-sm">Supplier assignments per region/branch (placeholder).</p>
      </Card>
    </div>
  );
}
