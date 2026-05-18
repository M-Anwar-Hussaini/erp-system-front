// @ts-nocheck
'use client';
// @ts-nocheck

import { Breadcrumb } from 'antd';
import Link from 'next/link';
import { HomeOutlined, TeamOutlined } from '@ant-design/icons';

export default function StaffBreadcrumb({ items = [] }) {
  const base = [
    { title: <Link href="/">Home</Link>, icon: <HomeOutlined /> },
    { title: <Link href="/staff">Staff</Link>, icon: <TeamOutlined /> },
    ...items,
  ].filter(Boolean);

  return (
    <Breadcrumb
      items={base.map((item, i) => ({
        title: item.icon ? <span className="flex items-center gap-1">{item.icon} {item.title}</span> : item.title,
      }))}
      className="mb-4"
    />
  );
}
