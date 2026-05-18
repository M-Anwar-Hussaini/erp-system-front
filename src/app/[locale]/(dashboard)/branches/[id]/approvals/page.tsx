// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { Card, Table, Tag, Button, Space } from 'antd';
import { ArrowLeftOutlined, AuditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';
import { MOCK_APPROVAL_REQUESTS } from '../../data/mockBranchDetail';

export default function BranchApprovalsPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const requests = (MOCK_APPROVAL_REQUESTS || []).filter((r) => r.branchId === branch?.id);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button type="primary" onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Approvals & Audit' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <AuditOutlined /> Approvals & Audit — {branch.name}
        </h1>
        <Link href={`/branches/${branch.id}`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
        </Link>
      </div>

      <Card size="small" title="Change requests (approval workflow)">
        <Table
          size="small"
          dataSource={requests}
          rowKey="id"
          onRow={(record) => ({ onClick: () => router.push(`/branches/${branch.id}/approvals/${record.id}`), style: { cursor: 'pointer' } })}
          columns={[
            { title: 'Type', dataIndex: 'type', key: 'type' },
            { title: 'Requested by', dataIndex: 'requestedBy', key: 'requestedBy' },
            { title: 'Approved by', dataIndex: 'approvedBy', key: 'approvedBy', render: (v) => v || '—' },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (s) => <Tag color={s === 'approved' ? 'green' : s === 'rejected' ? 'red' : 'orange'}>{s}</Tag>,
            },
            { title: 'When', dataIndex: 'when', key: 'when', render: (v) => new Date(v).toLocaleString() },
            {
              title: 'Action',
              key: 'action',
              render: (_, r) => (
                <Button type="link" size="small" onClick={(e) => { e.stopPropagation(); router.push(`/branches/${branch.id}/approvals/${r.id}`); }}>
                  View
                </Button>
              ),
            },
          ]}
          pagination={false}
        />
      </Card>
    </div>
  );
}
