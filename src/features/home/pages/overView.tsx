// @ts-nocheck
'use client';
// @ts-nocheck

import React from 'react';
import {
  Layout,
  Row,
  Col,
  Card,
  Statistic,
  ConfigProvider,
  theme,
  Popover,
} from 'antd';
import CountUp from 'react-countup';

import FinancialSummary from '../components/overViewpage/FinancialSummary';
import CashLiquidity from '../components/overViewpage/CashLiquidityCards';
import ProfitLossSnapshotChart from '../components/overViewpage/ProfitLossSnapshotChart';
import ReceivablesPayables from '../components/overViewpage/ReceivablesPayables';
import PurchasesSalesOverview from '../components/overViewpage/PurchasesSalesOverview';
import CommissionOverview from '../components/overViewpage/CommissionOverview';
import SellOverview from '../components/overViewpage/SellOverview';
import OpenTasksAlerts from '../components/overViewpage/OpenTasksAlerts';
import ProductionOverview from '../components/overViewpage/ProductionOverview';
import EmployeesOverview from '../components/overViewpage/EmployeesOverview';
import DashboardFilter from '../components/overViewpage/fillter';
import { useAppTranslations } from '@/hooks/use-app-translations';
import BranchesOverview from '../components/overViewpage/branchesOverview';
import DailyReport from "../components/overViewpage/dailyReport"
const { Content } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

const formatter = value => <CountUp end={value} separator="," />;

export default function OverviewPage() {
  const { darkmode } = useAppTranslations();

  const handleFilterChange = (filter) => {
    console.log('Filter Applied:', filter);
  };

  // تنظیم dynamic colors
  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#333';
  const today = new Date();
const todayDate = today.toLocaleDateString();
const monthDate = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });


  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: '#2f2f2f',
          colorBgBase: darkmode ? '#141414' : '#f0f2f5',
          colorBgContainer: bgContainer,
          colorTextBase: textColor,
          borderRadius: 8,
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: darkmode ? '#141414' : '#fff' }}>
        <DashboardFilter onChange={handleFilterChange} />

        <Content style={{  }}>
          {/* KPI TOP */}
 <Row gutter={[16, 16]}>
  <Col xs={24} sm={6}>
    <Popover
      content="Balance at the start of today before any transactions were recorded."
      title="Today Opening Balance"
    >
      <Card >
        <Statistic
          title={`Today Opening Balance (${todayDate})`}
          value={112893}
          formatter={formatter}
          style={{ color: textColor }}
        />
      </Card>
    </Popover>
  </Col>

  <Col xs={24} sm={6}>
    <Popover
      content="Balance after all today's transactions have been posted."
      title="Today Closing Balance"
    >
      <Card >
        <Statistic
          title={`Today Closing Balance (${todayDate})`}
          value={112893}
          formatter={formatter}
          style={{ color: textColor }}
        />
      </Card>
    </Popover>
  </Col>

  <Col xs={24} sm={6}>
    <Popover
      content="Balance at the beginning of the current month."
      title="Month Opening Balance"
    >
      <Card >
        <Statistic
          title={`Month Opening Balance (${monthDate})`}
          value={112893}
          formatter={formatter}
          style={{ color: textColor }}
        />
      </Card>
    </Popover>
  </Col>

  <Col xs={24} sm={6}>
    <Popover
      content="Current balance after all transactions recorded in this month."
      title="Month Closing Balance"
    >
      <Card >
        <Statistic
          title={`Month Closing Balance (${monthDate})`}
          value={112893}
          formatter={formatter}
          style={{ color: textColor }}
        />
      </Card>
    </Popover>
  </Col>
</Row>

          {/* FINANCIAL SUMMARY + CHART */}
          <Row  style={{ marginTop: 16 }}>
            <Col xs={24} lg={6}>
              <FinancialSummary darkmode={darkmode} />
            </Col>
            <Col xs={24} lg={18}>
              <ProfitLossSnapshotChart darkmode={darkmode} />
            </Col>
          </Row>
              <ReceivablesPayables darkmode={darkmode} />

          {/* SINGLE FULL WIDTH */}
          <Row gutter={[]} style={{ marginTop: 16 }}>
            <Col span={24}>
              <CashLiquidity darkmode={darkmode} />
            </Col>
          </Row>
            

          {/* DOUBLE COLUMNS */}
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} lg={6}>
              <PurchasesSalesOverview darkmode={darkmode} />
            </Col>
            <Col xs={24} lg={6}>
              <CommissionOverview darkmode={darkmode} />
            </Col>
            <Col xs={24} lg={6}>
              <SellOverview darkmode={darkmode} />
            </Col>
            <Col xs={24} lg={6}>
              <EmployeesOverview darkmode={darkmode} />
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} lg={12}>
              <OpenTasksAlerts darkmode={darkmode} />
            </Col>
            <Col xs={24} lg={12}>
              <ProductionOverview darkmode={darkmode} />
            </Col>
            <Row>
              <Col>
              <DailyReport darkmode={darkmode}/>
              </Col>
            </Row>
       
         
          </Row>
            <Col>
              <BranchesOverview darkmode={darkmode} />
            </Col>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}