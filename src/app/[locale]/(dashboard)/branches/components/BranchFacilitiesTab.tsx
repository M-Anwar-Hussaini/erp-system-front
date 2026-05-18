// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import { Card, Table, Select, Input, Row, Col, Tag, Button } from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { MOCK_FACILITIES_LIST } from '../data/mockBranchDetail';

const { Option } = Select;
const TYPE_COLORS = { machine: 'blue', line: 'green', warehouse: 'orange', vehicle: 'cyan' };
const STATUS_COLORS = { operational: 'green', maintenance: 'orange', inactive: 'default' };

export default function BranchFacilitiesTab({ branchId, branchFacilities }) {
  const [typeFilter, setTypeFilter] = useState(undefined);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [searchName, setSearchName] = useState('');

  const facilities = useMemo(() => {
    let list = (MOCK_FACILITIES_LIST || []).filter((f) => f.branchId === branchId);
    if (typeFilter) list = list.filter((f) => f.type === typeFilter);
    if (statusFilter) list = list.filter((f) => f.status === statusFilter);
    if (searchName) list = list.filter((f) => f.name.toLowerCase().includes(searchName.toLowerCase()));
    return list;
  }, [branchId, typeFilter, statusFilter, searchName]);

  return (
    <div className="space-y-4">
      <Row gutter={[16, 16]}>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Machines</div><div className="text-xl font-bold">{branchFacilities?.machines ?? '—'}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Lines</div><div className="text-xl font-bold">{branchFacilities?.lines ?? '—'}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Warehouses</div><div className="text-xl font-bold">{branchFacilities?.warehouses ?? '—'}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Vehicles</div><div className="text-xl font-bold">{branchFacilities?.vehicles ?? '—'}</div></Card></Col>
      </Row>
      <Card size="small">
        <div className="mb-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center">
            <FilterOutlined className="text-gray-500" />
            <Input placeholder="Search by name" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 180 }} allowClear />
            <Select placeholder="Type" allowClear style={{ width: 120 }} value={typeFilter} onChange={setTypeFilter}>
              <Option value="machine">Machine</Option>
              <Option value="line">Line</Option>
              <Option value="warehouse">Warehouse</Option>
              <Option value="vehicle">Vehicle</Option>
            </Select>
            <Select placeholder="Status" allowClear style={{ width: 120 }} value={statusFilter} onChange={setStatusFilter}>
              <Option value="operational">Operational</Option>
              <Option value="maintenance">Maintenance</Option>
            </Select>
            <Button size="small" onClick={() => { setTypeFilter(undefined); setStatusFilter(undefined); setSearchName(''); }}>Reset</Button>
          </div>
          <Link href={`/branches/${branchId}/facilities`}><Button size="small">View full page</Button></Link>
        </div>
        <Table
          size="small"
          dataSource={facilities}
          rowKey="id"
          columns={[
            { title: 'Name', dataIndex: 'name', key: 'name' },
            { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => <Tag color={TYPE_COLORS[t]}>{t}</Tag> },
            { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={STATUS_COLORS[s]}>{s}</Tag> },
            { title: 'Last Maintenance', dataIndex: 'lastMaintenance', key: 'lastMaintenance' },
          ]}
          pagination={{ pageSize: 5 }}
        />
      </Card>
    </div>
  );
}
