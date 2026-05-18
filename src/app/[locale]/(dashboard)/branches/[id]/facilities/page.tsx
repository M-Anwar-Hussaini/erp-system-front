// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Card, Table, Select, Input, Row, Col, Tag, Button } from 'antd';
import { ArrowLeftOutlined, ToolOutlined, FilterOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';
import { MOCK_FACILITIES_LIST } from '../../data/mockBranchDetail';

const { Option } = Select;
const TYPE_COLORS = { machine: 'blue', line: 'green', warehouse: 'orange', vehicle: 'cyan' };
const STATUS_COLORS = { operational: 'green', maintenance: 'orange', inactive: 'default' };

export default function BranchFacilitiesPage() {
  const params = useParams();
  const branch = getBranchDetail(params?.id);
  const [typeFilter, setTypeFilter] = useState(undefined);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [searchName, setSearchName] = useState('');

  const facilities = useMemo(() => {
    let list = (MOCK_FACILITIES_LIST || []).filter((f) => f.branchId === branch?.id);
    if (typeFilter) list = list.filter((f) => f.type === typeFilter);
    if (statusFilter) list = list.filter((f) => f.status === statusFilter);
    if (searchName) list = list.filter((f) => f.name.toLowerCase().includes(searchName.toLowerCase()));
    return list;
  }, [branch?.id, typeFilter, statusFilter, searchName]);

  const summary = useMemo(() => {
    const list = (MOCK_FACILITIES_LIST || []).filter((f) => f.branchId === branch?.id);
    return {
      machines: list.filter((f) => f.type === 'machine').length,
      lines: list.filter((f) => f.type === 'line').length,
      warehouses: list.filter((f) => f.type === 'warehouse').length,
      vehicles: list.filter((f) => f.type === 'vehicle').length,
    };
  }, [branch?.id]);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button type="primary" onClick={() => (window.location.href = '/branches')}>Back</Button></Card>
      </div>
    );
  }

  const { facilities: branchFacilities } = branch;

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Facilities' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <ToolOutlined /> Facilities / Assets — {branch.name}
        </h1>
        <Link href={`/branches/${branch.id}`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
        </Link>
      </div>

      <Row gutter={[16, 16]}>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Machines</div><div className="text-xl font-bold">{branchFacilities?.machines ?? summary.machines}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Lines</div><div className="text-xl font-bold">{branchFacilities?.lines ?? summary.lines}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Warehouses</div><div className="text-xl font-bold">{branchFacilities?.warehouses ?? summary.warehouses}</div></Card></Col>
        <Col span={6}><Card size="small"><div className="text-gray-500 text-sm">Vehicles</div><div className="text-xl font-bold">{branchFacilities?.vehicles ?? summary.vehicles}</div></Card></Col>
      </Row>

      <Card size="small">
        <div className="mb-4 flex flex-wrap gap-3 items-center">
          <FilterOutlined className="text-gray-500" />
          <Input placeholder="Search by name" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Select placeholder="Type" allowClear style={{ width: 140 }} value={typeFilter} onChange={setTypeFilter}>
            <Option value="machine">Machine</Option>
            <Option value="line">Line</Option>
            <Option value="warehouse">Warehouse</Option>
            <Option value="vehicle">Vehicle</Option>
          </Select>
          <Select placeholder="Status" allowClear style={{ width: 140 }} value={statusFilter} onChange={setStatusFilter}>
            <Option value="operational">Operational</Option>
            <Option value="maintenance">Maintenance</Option>
            <Option value="inactive">Inactive</Option>
          </Select>
          <Button onClick={() => { setTypeFilter(undefined); setStatusFilter(undefined); setSearchName(''); }}>Reset</Button>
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
          pagination={{ pageSize: 10, showSizeChanger: true }}
        />
      </Card>
    </div>
  );
}
