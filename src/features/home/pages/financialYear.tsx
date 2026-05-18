// @ts-nocheck
"use client"
// @ts-nocheck

import { Row, Col } from "antd"
import FinanceCourseStats from "../components/financialyear/FinanceCourseStats"
import FinanceCoursesTable from "../components/financialyear/FinanceCoursesTable"
import FinanceCourseChart from "../components/financialyear/FinanceCourseChart"

export default function FinanceCoursesPage() {

  return (
    <div style={{ padding: 24 }}>

      <Row gutter={[16,16]}>
        <Col span={24}>
          <FinanceCourseStats />
        </Col>

        <Col span={24}>
          <FinanceCoursesTable />
        </Col>

        <Col span={24}>
          <FinanceCourseChart />
        </Col>
      </Row>

    </div>
  )
}