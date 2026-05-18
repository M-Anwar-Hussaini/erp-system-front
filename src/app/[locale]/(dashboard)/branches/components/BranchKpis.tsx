// @ts-nocheck
'use client';
// @ts-nocheck

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, Row, Col, Statistic, Progress } from 'antd';
import {
  BarChartOutlined,
  SafetyCertificateOutlined,
  InboxOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

export default function BranchKpis({ kpis }) {
  const production = kpis?.production ?? {};
  const quality = kpis?.quality ?? {};
  const inventory = kpis?.inventory ?? {};
  const safety = kpis?.safety ?? {};

  const barOptions = {
    chart: { type: 'bar', toolbar: { show: false }, height: 220 },
    plotOptions: { bar: { horizontal: false, columnWidth: '60%', borderRadius: 4 } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Production', 'Quality', 'Inventory', 'Safety'],
    },
    yaxis: { max: 100 },
    colors: ['#1890ff', '#52c41a', '#faad14', '#722ed1'],
    legend: { show: false },
  };
  const barSeries = [
    {
      name: 'Score',
      data: [
        Number(production.oee) || 0,
        Number(quality.auditScore) || 0,
        Math.min(100, ((inventory.rawMaterials / (inventory.reorderLevel * 5)) * 100) || 0),
        Number(safety.trainingCompletion) || 0,
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title={<span className="text-gray-500">Output</span>}
              value={production.output ?? '—'}
              prefix={<RiseOutlined className="text-blue-500" />}
            />
            <div className="text-xs text-gray-400 mt-1">Production output</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title={<span className="text-gray-500">OEE %</span>}
              value={production.oee ?? '—'}
              suffix="%"
              prefix={<BarChartOutlined className="text-green-500" />}
            />
            <Progress percent={Number(production.oee) || 0} size="small" showInfo={false} className="mt-1" />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title={<span className="text-gray-500">Downtime %</span>}
              value={production.downtime ?? '—'}
              suffix="%"
              prefix={<FallOutlined className="text-orange-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title={<span className="text-gray-500">Defect Rate</span>}
              value={quality.defectRate ?? '—'}
              suffix="%"
              prefix={<SafetyCertificateOutlined className="text-purple-500" />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Returns" value={quality.returns ?? '—'} />
            <div className="text-xs text-gray-400 mt-1">Quality returns</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Audit Score" value={quality.auditScore ?? '—'} suffix="/ 100" />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Raw Materials"
              value={inventory.rawMaterials ?? '—'}
              prefix={<InboxOutlined className="text-cyan-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Finished Goods" value={inventory.finishedGoods ?? '—'} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Reorder Level" value={inventory.reorderLevel ?? '—'} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Safety Incidents" value={safety.incidents ?? '—'} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Training Completion" value={safety.trainingCompletion ?? '—'} suffix="%" />
            <Progress percent={Number(safety.trainingCompletion) || 0} size="small" showInfo={false} className="mt-1" />
          </Card>
        </Col>
      </Row>

      {typeof window !== 'undefined' && (
        <Card size="small" title="KPI overview">
          <Chart
            options={barOptions}
            series={barSeries}
            type="bar"
            height={220}
          />
        </Card>
      )}
    </div>
  );
}
