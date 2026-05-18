// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, Descriptions, Button, Timeline, Input, Space, message } from 'antd';
import { ArrowLeftOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from "@/app/[locale]/(dashboard)/branches/components/BranchBreadcrumb";
import { getBranchDetail } from '@/app/[locale]/(dashboard)/branches/data/mockBranches';
import { MOCK_APPROVAL_REQUESTS, MOCK_APPROVAL_TIMELINE } from '@/app/[locale]/(dashboard)/branches/data/mockBranchDetail';

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const requestId = Number(params?.requestId);
  const [comment, setComment] = useState('');
  const [timeline, setTimeline] = useState(MOCK_APPROVAL_TIMELINE);
  const [request, setRequest] = useState(MOCK_APPROVAL_REQUESTS.find((r) => r.id === requestId));

  const items = (timeline[requestId] || []).slice().reverse();

  const handleApprove = () => {
    setRequest((prev) => (prev ? { ...prev, status: 'approved', approvedBy: 'Current User' } : null));
    setTimeline((prev) => ({
      ...prev,
      [requestId]: [
        ...(prev[requestId] || []),
        { id: `a${requestId}-${Date.now()}`, action: 'approved', by: 'Current User', at: new Date().toISOString(), comment: comment || null },
      ],
    }));
    setComment('');
    message.success('Request approved.');
  };

  const handleReject = () => {
    setRequest((prev) => (prev ? { ...prev, status: 'rejected', approvedBy: 'Current User' } : null));
    setTimeline((prev) => ({
      ...prev,
      [requestId]: [
        ...(prev[requestId] || []),
        { id: `a${requestId}-${Date.now()}`, action: 'rejected', by: 'Current User', at: new Date().toISOString(), comment: comment || null },
      ],
    }));
    setComment('');
    message.success('Request rejected.');
  };

  const addCommentOnly = () => {
    if (!comment.trim()) return;
    setTimeline((prev) => ({
      ...prev,
      [requestId]: [
        ...(prev[requestId] || []),
        { id: `a${requestId}-${Date.now()}`, action: 'comment', by: 'Current User', at: new Date().toISOString(), comment },
      ],
    }));
    setComment('');
    message.success('Comment added.');
  };

  if (!branch || !request) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Approval request not found.</p><Button onClick={() => router.push(`/branches/${branch?.id}/approvals`)}>Back</Button></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: <Link href={`/branches/${branch.id}/approvals`}>Approvals</Link> }, { title: `Request #${request.id}` }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0">Approval request — {request.type}</h1>
        <Link href={`/branches/${branch.id}/approvals`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Approvals</Button>
        </Link>
      </div>

      <Card size="small" title="Audit details">
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Type">{request.type}</Descriptions.Item>
          <Descriptions.Item label="Requested by">{request.requestedBy}</Descriptions.Item>
          <Descriptions.Item label="Status">{request.status}</Descriptions.Item>
          <Descriptions.Item label="When">{new Date(request.when).toLocaleString()}</Descriptions.Item>
          {request.details && (
            <>
              <Descriptions.Item label="Field">{request.details.field}</Descriptions.Item>
              <Descriptions.Item label="Old value">{request.details.oldVal}</Descriptions.Item>
              <Descriptions.Item label="New value">{request.details.newVal}</Descriptions.Item>
            </>
          )}
        </Descriptions>

        {request.status === 'pending' && (
          <div className="mt-4">
            <div className="text-gray-500 text-sm mb-2">Add comment (optional)</div>
            <Space.Compact style={{ width: '100%', maxWidth: 400 }} className="mb-2">
              <Input placeholder="Comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
              <Button onClick={addCommentOnly} disabled={!comment.trim()}>Add comment</Button>
            </Space.Compact>
            <div className="flex gap-2">
              <Button type="primary" icon={<CheckOutlined />} onClick={handleApprove}>Approve</Button>
              <Button danger icon={<CloseOutlined />} onClick={handleReject}>Deny</Button>
            </div>
          </div>
        )}
      </Card>

      <Card size="small" title="Timeline">
        <Timeline
          items={items.map((item) => ({
            color: item.action === 'approved' ? 'green' : item.action === 'rejected' ? 'red' : 'blue',
            children: (
              <div>
                <div className="font-medium">
                  {item.action === 'requested' && `Requested by ${item.by}`}
                  {item.action === 'approved' && `Approved by ${item.by}`}
                  {item.action === 'rejected' && `Rejected by ${item.by}`}
                  {item.action === 'comment' && `${item.by}: ${item.comment}`}
                </div>
                {item.comment && item.action !== 'comment' && <div className="text-gray-600">{item.comment}</div>}
                <div className="text-gray-500 text-sm">{new Date(item.at).toLocaleString()}</div>
              </div>
            ),
          }))}
        />
      </Card>
    </div>
  );
}
