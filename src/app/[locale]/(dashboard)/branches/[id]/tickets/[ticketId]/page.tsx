// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Card, Timeline, Tag, Button, Select, Input, Space, message } from 'antd';
import { ArrowLeftOutlined, CommentOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../../data/mockBranches';
import { MOCK_TICKETS, MOCK_TICKET_TIMELINE } from '../../../data/mockBranchDetail';
import { ALERT_TYPES } from '../../../data/constants';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'resolved', label: 'Resolved' },
];

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const ticketId = Number(params?.ticketId);
  const allTickets = useMemo(() => MOCK_TICKETS, []);
  const [tickets, setTickets] = useState(allTickets);
  const [timeline, setTimeline] = useState(MOCK_TICKET_TIMELINE);
  const [newStatus, setNewStatus] = useState(undefined);
  const [newComment, setNewComment] = useState('');
  const [updating, setUpdating] = useState(false);

  const ticket = tickets.find((t) => t.id === ticketId) || allTickets.find((t) => t.id === ticketId);
  const items = (timeline[ticketId] || []).slice().reverse();

  const updateStatus = () => {
    if (!newStatus || !ticket) return;
    setUpdating(true);
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t)));
    setTimeline((prev) => ({
      ...prev,
      [ticketId]: [
        ...(prev[ticketId] || []),
        { id: `t${ticketId}-${Date.now()}`, action: 'status', by: 'Current User', at: new Date().toISOString(), comment: null, meta: { from: ticket.status, to: newStatus } },
      ],
    }));
    setNewStatus(undefined);
    setUpdating(false);
    message.success('Status updated.');
  };

  const addComment = () => {
    if (!newComment.trim() || !ticket) return;
    setTimeline((prev) => ({
      ...prev,
      [ticketId]: [
        ...(prev[ticketId] || []),
        { id: `t${ticketId}-${Date.now()}`, action: 'comment', by: 'Current User', at: new Date().toISOString(), comment: newComment.trim() },
      ],
    }));
    setNewComment('');
    message.success('Comment added.');
  };

  if (!branch || !ticket) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Ticket not found.</p><Button onClick={() => router.push(`/branches/${branch?.id}/tickets`)}>Back to Tickets</Button></Card>
      </div>
    );
  }

  const renderTimelineLabel = (item) => {
    if (item.action === 'created') return `Ticket created by ${item.by}`;
    if (item.action === 'status') return `Status changed ${item.meta?.from} → ${item.meta?.to} by ${item.by}`;
    if (item.action === 'comment') return `${item.by}: ${item.comment}`;
    return `${item.action} by ${item.by}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: <Link href={`/branches/${branch.id}/tickets`}>Tickets</Link> }, { title: `#${ticket.id}` }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0">
          Ticket #{ticket.id} — {ticket.title}
        </h1>
        <Link href={`/branches/${branch.id}/tickets`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Tickets</Button>
        </Link>
      </div>

      <Card size="small" title="Details">
        <div className="flex flex-wrap gap-2 mb-4">
          <Tag color={ALERT_TYPES[ticket.type]?.color}>{ALERT_TYPES[ticket.type]?.label || ticket.type}</Tag>
          <Tag color={ticket.priority === 'critical' ? 'red' : 'orange'}>{ticket.priority}</Tag>
          <Tag>{ticket.status}</Tag>
          <span className="text-gray-500 text-sm">Created by {ticket.createdBy} · {new Date(ticket.createdAt).toLocaleString()}</span>
        </div>

        <div className="mb-4">
          <div className="text-gray-500 text-sm mb-1">Update status</div>
          <Space>
            <Select
              placeholder="New status"
              style={{ width: 160 }}
              value={newStatus}
              onChange={setNewStatus}
              options={STATUS_OPTIONS.filter((o) => o.value !== ticket.status).map((o) => ({ label: o.label, value: o.value }))}
            />
            <Button type="primary" onClick={updateStatus} disabled={!newStatus} loading={updating}>Update</Button>
          </Space>
        </div>

        <div>
          <div className="text-gray-500 text-sm mb-1">Add comment</div>
          <Space.Compact style={{ width: '100%', maxWidth: 400 }}>
            <Input placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} onPressEnter={addComment} />
            <Button type="primary" icon={<CommentOutlined />} onClick={addComment} disabled={!newComment.trim()}>Add</Button>
          </Space.Compact>
        </div>
      </Card>

      <Card size="small" title="Timeline">
        <Timeline
          items={items.map((item) => ({
            color: item.action === 'comment' ? 'blue' : 'green',
            children: (
              <div>
                <div className="font-medium">{renderTimelineLabel(item)}</div>
                <div className="text-gray-500 text-sm">{new Date(item.at).toLocaleString()}</div>
              </div>
            ),
          }))}
        />
      </Card>
    </div>
  );
}
