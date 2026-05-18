// @ts-nocheck
"use client"
// @ts-nocheck

import { Card, Row, Col, Statistic } from "antd"

export default function FinanceCourseStats() {

  return (
    <Row gutter={16}>

      <Col span={6}>
        <Card>
          <Statistic title="Total Courses" value={24} />
        </Card>
      </Col>

      <Col span={6}>
        <Card>
          <Statistic title="Open Courses" value={10} />
        </Card>
      </Col>

      <Col span={6}>
        <Card>
          <Statistic title="Closed Courses" value={8} />
        </Card>
      </Col>

      <Col span={6}>
        <Card>
          <Statistic title="Pending Courses" value={6} />
        </Card>
      </Col>

    </Row>
  )
}