// @ts-nocheck
'use client';
// @ts-nocheck

import { Space, Tooltip, Tag } from 'antd';
import { WarningOutlined, SafetyCertificateOutlined, ToolOutlined } from '@ant-design/icons';
import { ALERT_TYPES } from '../data/constants';

const iconMap = {
  quality: WarningOutlined,
  safety: SafetyCertificateOutlined,
  machine_down: ToolOutlined,
};

export default function AlertsCell({ alerts = [] }) {
  if (!alerts?.length) return <span className="text-gray-400">—</span>;
  return (
    <Space size="small">
      {alerts.map((a) => {
        const cfg = ALERT_TYPES[a.type];
        const Icon = iconMap[a.type];
        if (!cfg || a.count === 0) return null;
        return (
          <Tooltip key={a.type} title={`${cfg.label}: ${a.count}`}>
            <Tag color={cfg.color}>
              {Icon && <Icon className="mr-1" />}
              {a.count}
            </Tag>
          </Tooltip>
        );
      })}
    </Space>
  );
}
