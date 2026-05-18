// @ts-nocheck
'use client';
// @ts-nocheck

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, Table, Tag, Button } from 'antd';
import { HistoryOutlined } from '@ant-design/icons';
import { MOCK_APPROVAL_REQUESTS } from '../data/mockBranchDetail';

const MOCK_AUDIT = [
  { who: 'Admin', what: 'Branch hours', oldVal: '08:00-18:00', newVal: '06:00-22:00', when: '2025-02-17T14:00:00' },
];

export default function ApprovalsAudit({ branchId }) {
  const router = useRouter();
  const requests = (MOCK_APPROVAL_REQUESTS || []).filter((r) => r.branchId === branchId);

  const onRow = branchId
    ? (record) => ({
        onClick: () => router.push(`/branches/${branchId}/approvals/${record.id}`),
        style: { cursor: 'pointer' },
      })
    : undefined;

  return (
    <div className="space-y-4">
      <Card size="small" title="Change requests (approval workflow)">
        <p className="text-gray-500 text-sm mb-2">Click a row to view details, approve, deny, or add comment.</p>
        <Table
          size="small"
          dataSource={requests}
          rowKey="id"
          onRow={onRow}
          columns={[
            { title: 'Type', dataIndex: 'type', key: 'type' },
            { title: 'Requested by', dataIndex: 'requestedBy', key: 'requestedBy' },
            { title: 'Approved by', dataIndex: 'approvedBy', key: 'approvedBy', render: (v) => v || '—' },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (s) => (
                <Tag color={s === 'approved' ? 'green' : s === 'rejected' ? 'red' : 'orange'}>{s}</Tag>
              ),
            },
            { title: 'When', dataIndex: 'when', key: 'when', render: (v) => new Date(v).toLocaleString() },
            {
              title: 'Action',
              key: 'action',
              render: (_, r) =>
                branchId ? (
                  <Button type="link" size="small" onClick={(e) => { e.stopPropagation(); router.push(`/branches/${branchId}/approvals/${r.id}`); }}>View</Button>
                ) : null,
            },
          ]}
          pagination={false}
        />
        {branchId && (
          <div className="mt-2">
            <Link href={`/branches/${branchId}/approvals`}>View all on approvals page</Link>
          </div>
        )}
      </Card>
      <Card size="small" title="Audit log (who changed what, when)">
        <Table
          size="small"
          dataSource={MOCK_AUDIT}
          rowKey={(r, i) => i}
          columns={[
            { title: 'Who', dataIndex: 'who', key: 'who' },
            { title: 'What', dataIndex: 'what', key: 'what' },
            { title: 'Old → New', key: 'change', render: (_, r) => `${r.oldVal} → ${r.newVal}` },
            { title: 'When', dataIndex: 'when', key: 'when', render: (v) => new Date(v).toLocaleString() },
          ]}
          pagination={false}
        />
        <Button type="link" icon={<HistoryOutlined />} className="mt-2">Export for compliance</Button>
      </Card>
    </div>
  );
}
