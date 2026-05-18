// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  Descriptions,
  Tabs,
  Tag,
  Button,
  Space,
  Switch,
  Row,
  Col,
  Table,
  Empty,
} from 'antd';
import {
  EditOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  ToolOutlined,
  AppstoreOutlined,
  InboxOutlined,
  BarChartOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
  HistoryOutlined,
  LockOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../components/BranchBreadcrumb';
import BranchStatusBadge from '../components/BranchStatusBadge';
import BranchStatusControls from '../components/BranchStatusControls';
import UserAccessRoles from '../components/UserAccessRoles';
import ApprovalsAudit from '../components/ApprovalsAudit';
import InventoryControls from '../components/InventoryControls';
import ProductionControls from '../components/ProductionControls';
import BranchProductsBom from '../components/BranchProductsBom';
import BranchKpis from '../components/BranchKpis';
import BranchFacilitiesTab from '../components/BranchFacilitiesTab';
import { getBranchDetail } from '../data/mockBranches';
import { MOCK_TICKETS } from '../data/mockBranchDetail';
import { ALERT_TYPES } from '../data/constants';

const MOCK_AUDIT = [
  { who: 'Admin', what: 'Branch hours', oldVal: '08:00-18:00', newVal: '06:00-22:00', when: '2025-02-17T14:00:00' },
  { who: 'HQ Ops', what: 'Reorder level', oldVal: '80', newVal: '100', when: '2025-02-16T10:00:00' },
];

export default function BranchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card>
          <Empty description="Branch not found" />
          <Button type="primary" onClick={() => router.push('/branches')}>Back to Branches</Button>
        </Card>
      </div>
    );
  }

  const { teams, facilities, products, bomVersions, kpis, emergencyBanner } = branch;

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }]} />

      {emergencyBanner && (
        <Card className="border-orange-500 bg-orange-50" size="small">
          <WarningOutlined className="text-orange-600 mr-2" />
          <strong>Emergency:</strong> {emergencyBanner}
        </Card>
      )}

      {/* Header */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold m-0">{branch.name}</h1>
              <p className="text-gray-500 m-0 mt-1">{branch.code} · {branch.city}, {branch.country}</p>
            </div>
            <BranchStatusBadge status={branch.status} />
            <Switch checked={branch.status === 'open'} size="small" />
          </div>
          <Space>
            <Link href={`/branches/${branch.id}/edit`}>
              <Button type="primary" icon={<EditOutlined />}>Edit Branch</Button>
            </Link>
          </Space>
        </div>
        <div className="mt-4">
          <BranchStatusControls
            branchId={branch.id}
            currentStatus={branch.status}
            onStatusChange={() => {}}
          />
        </div>
      </Card>

      {/* KPIs summary */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div className="flex items-center gap-3">
              <BarChartOutlined className="text-2xl text-blue-500" />
              <div>
                <div className="text-gray-500 text-sm">Output / Target</div>
                <div className="font-bold">{branch.todayOutput} / {branch.todayTarget}</div>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div className="flex items-center gap-3">
              <AppstoreOutlined className="text-2xl text-green-500" />
              <div>
                <div className="text-gray-500 text-sm">OEE</div>
                <div className="font-bold">{kpis?.production?.oee ?? '—'}%</div>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div className="flex items-center gap-3">
              <SafetyCertificateOutlined className="text-2xl text-purple-500" />
              <div>
                <div className="text-gray-500 text-sm">Defect Rate</div>
                <div className="font-bold">{kpis?.quality?.defectRate ?? '—'}%</div>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <div className="flex items-center gap-3">
              <TeamOutlined className="text-2xl text-cyan-500" />
              <div>
                <div className="text-gray-500 text-sm">Staff</div>
                <div className="font-bold">{teams?.staffCount ?? '—'}</div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Tabs
        items={[
          {
            key: 'info',
            label: (
              <span className="flex items-center gap-2">
                <EnvironmentOutlined /> Branch Info
              </span>
            ),
            children: (
              <Card size="small">
                <Descriptions column={{ xs: 1, sm: 2, md: 3 }} bordered size="small">
                  <Descriptions.Item label="Address">{branch.fullAddress}</Descriptions.Item>
                  <Descriptions.Item label="Contact">{branch.phone}</Descriptions.Item>
                  <Descriptions.Item label="Working Hours">{branch.workingHours}</Descriptions.Item>
                  <Descriptions.Item label="Timezone">{branch.timezone}</Descriptions.Item>
                  <Descriptions.Item label="Currency">{branch.currency}</Descriptions.Item>
                  <Descriptions.Item label="Shifts">{branch.shifts?.join(', ')}</Descriptions.Item>
                  <Descriptions.Item label="Working Days">{branch.workingDays?.join(', ')}</Descriptions.Item>
                </Descriptions>
                <div className="mt-4 flex items-center gap-2">
                  <Link href={`/branches/${branch.id}/info`}>
                    <Button type="primary" size="small">View full details & map</Button>
                  </Link>
                </div>
              </Card>
            ),
          },
          {
            key: 'teams',
            label: (
              <span className="flex items-center gap-2">
                <TeamOutlined /> Teams
              </span>
            ),
            children: (
              <Card size="small">
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="Manager">{teams?.manager}</Descriptions.Item>
                  <Descriptions.Item label="Supervisors">{teams?.supervisors}</Descriptions.Item>
                  <Descriptions.Item label="Staff Count">{teams?.staffCount}</Descriptions.Item>
                  <Descriptions.Item label="Shifts">{teams?.shifts}</Descriptions.Item>
                </Descriptions>
                <div className="mt-4">
                  <Link href={`/branches/${branch.id}/teams`}>
                    <Button type="primary" size="small">View workers table & filters</Button>
                  </Link>
                </div>
              </Card>
            ),
          },
          {
            key: 'facilities',
            label: (
              <span className="flex items-center gap-2">
                <ToolOutlined /> Facilities / Assets
              </span>
            ),
            children: <BranchFacilitiesTab branchId={branch.id} branchFacilities={facilities} />,
          },
          {
            key: 'products',
            label: (
              <span className="flex items-center gap-2">
                <AppstoreOutlined /> Products & BOM
              </span>
            ),
            children: <BranchProductsBom branchId={branch.id} />,
          },
          {
            key: 'kpis',
            label: (
              <span className="flex items-center gap-2">
                <BarChartOutlined /> KPIs
              </span>
            ),
            children: <BranchKpis kpis={kpis} />,
          },
          {
            key: 'inventory',
            label: (
              <span className="flex items-center gap-2">
                <InboxOutlined /> Inventory Controls
              </span>
            ),
            children: <InventoryControls />,
          },
          {
            key: 'production',
            label: (
              <span className="flex items-center gap-2">
                <BarChartOutlined /> Production Controls
              </span>
            ),
            children: <ProductionControls />,
          },
          {
            key: 'alerts',
            label: (
              <span className="flex items-center gap-2">
                <WarningOutlined /> Issues & Alerts
              </span>
            ),
            children: (
              <Card size="small">
                <div className="mb-3">
                  <Link href={`/branches/${branch.id}/tickets`}>
                    <Button type="primary" size="small">Create ticket / View all</Button>
                  </Link>
                </div>
                <Table
                  size="small"
                  dataSource={(MOCK_TICKETS || []).filter((t) => t.branchId === branch.id)}
                  rowKey="id"
                  columns={[
                    { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => <Tag color={ALERT_TYPES[t]?.color}>{ALERT_TYPES[t]?.label || t}</Tag> },
                    { title: 'Title', dataIndex: 'title', key: 'title' },
                    { title: 'Status', dataIndex: 'status', key: 'status' },
                    { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (v) => new Date(v).toLocaleString() },
                  ]}
                  pagination={false}
                  onRow={(record) => ({ onClick: () => router.push(`/branches/${branch.id}/tickets/${record.id}`), style: { cursor: 'pointer' } })}
                />
              </Card>
            ),
          },
          {
            key: 'access',
            label: (
              <span className="flex items-center gap-2">
                <LockOutlined /> User Access & Roles
              </span>
            ),
            children: (
              <>
                <div className="mb-3">
                  <Link href={`/branches/${branch.id}/users`}>
                    <Button type="primary" size="small">View users & edit roles</Button>
                  </Link>
                </div>
                <UserAccessRoles branchId={branch.id} />
              </>
            ),
          },
          {
            key: 'approvals',
            label: (
              <span className="flex items-center gap-2">
                <AuditOutlined /> Approvals & Audit
              </span>
            ),
            children: <ApprovalsAudit branchId={branch.id} />,
          },
          {
            key: 'audit',
            label: (
              <span className="flex items-center gap-2">
                <HistoryOutlined /> Audit Trail
              </span>
            ),
            children: (
              <Card size="small">
                <Table
                  size="small"
                  dataSource={MOCK_AUDIT}
                  rowKey={(r) => `${r.who}-${r.what}-${r.when}`}
                  columns={[
                    { title: 'Who', dataIndex: 'who', key: 'who' },
                    { title: 'What', dataIndex: 'what', key: 'what' },
                    { title: 'Old', dataIndex: 'oldVal', key: 'oldVal' },
                    { title: 'New', dataIndex: 'newVal', key: 'newVal' },
                    { title: 'When', dataIndex: 'when', key: 'when', render: (v) => new Date(v).toLocaleString() },
                  ]}
                  pagination={false}
                />
                <Button type="link" className="mt-2">Export for compliance</Button>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
}
