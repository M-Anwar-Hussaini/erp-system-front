// @ts-nocheck
'use client';
// @ts-nocheck

import { Tag } from 'antd';
import { BRANCH_STATUS } from '../data/constants';

export default function BranchStatusBadge({ status }) {
  const config = BRANCH_STATUS[status] || BRANCH_STATUS.closed;
  return <Tag color={config.color}>{config.label}</Tag>;
}
