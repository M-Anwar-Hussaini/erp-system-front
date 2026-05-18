// @ts-nocheck
'use client';
// @ts-nocheck

import { Card, Select, DatePicker, Input, Button, Space } from 'antd';
import { useState } from 'react';

const { Option } = Select;

export default function BranchStatusControls({ branchId, currentStatus, onStatusChange }) {
  const [reason, setReason] = useState('');
  const [closureRange, setClosureRange] = useState(null);
  const [banner, setBanner] = useState('');

  return (
    <Card size="small" title="Branch Status Controls">
      <Space orientation="vertical" className="w-full" size="middle">
        <div>
          <span className="text-gray-500 mr-2">Status:</span>
          <Select
            value={currentStatus}
            onChange={onStatusChange}
            style={{ width: 140 }}
            options={[
              { value: 'open', label: 'Open' },
              { value: 'closed', label: 'Closed' },
              { value: 'maintenance', label: 'Maintenance' },
            ]}
          />
        </div>
        {(currentStatus === 'closed' || currentStatus === 'maintenance') && (
          <>
            <div>
              <span className="text-gray-500 block mb-1">Reason (optional)</span>
              <Input
                placeholder="e.g. Annual maintenance"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <div>
              <span className="text-gray-500 block mb-1">Start / End time</span>
              <DatePicker.RangePicker
                showTime
                value={closureRange}
                onChange={setClosureRange}
                className="w-full"
              />
            </div>
          </>
        )}
        <div>
          <span className="text-gray-500 block mb-1">Emergency banner (visible to branch)</span>
          <Input
            placeholder="e.g. Machine line 2 down - ETA 2h"
            value={banner}
            onChange={(e) => setBanner(e.target.value)}
          />
          <Button type="primary" size="small" className="mt-2">Update banner</Button>
        </div>
      </Space>
    </Card>
  );
}
