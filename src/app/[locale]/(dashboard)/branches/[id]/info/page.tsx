// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { Card, Descriptions, Button, Row, Col, Space } from 'antd';
import { ArrowLeftOutlined, EnvironmentOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';

function GoogleMapEmbed({ address }) {
  const q = encodeURIComponent(address || '');
  const embedUrl = `https://www.google.com/maps?q=${q}&output=embed`;
  return (
    <div className="w-full rounded-lg overflow-hidden border border-gray-200" style={{ minHeight: 400 }}>
      <iframe
        title="Branch location"
        src={embedUrl}
        width="100%"
        height="400"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

export default function BranchInfoPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card>
          <p>Branch not found.</p>
          <Button type="primary" onClick={() => router.push('/branches')}>Back to Branches</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Branch Info' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <EnvironmentOutlined /> Branch Info — {branch.name}
        </h1>
        <Space>
          <Link href={`/branches/${branch.id}`}>
            <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
          </Link>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card size="small" title="Branch details">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Address">{branch.fullAddress}</Descriptions.Item>
              <Descriptions.Item label="City">{branch.city}</Descriptions.Item>
              <Descriptions.Item label="Country">{branch.country}</Descriptions.Item>
              <Descriptions.Item label="Contact">{branch.phone}</Descriptions.Item>
              <Descriptions.Item label="Manager">{branch.manager}</Descriptions.Item>
              <Descriptions.Item label="Working Hours">{branch.workingHours}</Descriptions.Item>
              <Descriptions.Item label="Timezone">{branch.timezone}</Descriptions.Item>
              <Descriptions.Item label="Currency">{branch.currency}</Descriptions.Item>
              <Descriptions.Item label="Shifts">{branch.shifts?.join(', ') ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="Working Days">{branch.workingDays?.join(', ') ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="Code">{branch.code}</Descriptions.Item>
              <Descriptions.Item label="Region">{branch.region}</Descriptions.Item>
              <Descriptions.Item label="Factory Type">{branch.factoryType}</Descriptions.Item>
              <Descriptions.Item label="Capacity">{branch.capacity}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card size="small" title="Location on map">
            <GoogleMapEmbed address={branch.fullAddress} />
            <p className="text-gray-500 text-sm mt-2">
              Map: {branch.city}, {branch.country}
            </p>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
