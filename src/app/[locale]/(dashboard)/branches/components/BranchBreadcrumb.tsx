// @ts-nocheck
'use client';
// @ts-nocheck

import { Breadcrumb } from 'antd';
import Link from 'next/link';
import { HomeOutlined } from '@ant-design/icons';

export default function BranchBreadcrumb({ items = [] }) {
  const base = [
    { title: <Link href="/">Home</Link>, icon: <HomeOutlined /> },
    { title: <Link href="/branches">Branches</Link> },
    ...items,
  ].filter(Boolean);

  return (
    <Breadcrumb
      items={base.map((item, i) => ({
        title: item.icon ? <span>{item.icon} {item.title}</span> : item.title,
      }))}
      className="mb-4"
    />
  );
}
