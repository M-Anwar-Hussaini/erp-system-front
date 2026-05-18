// @ts-nocheck
'use client';
// @ts-nocheck

import React from 'react';
import { Layout, Row, Col, Card, Statistic, ConfigProvider, theme, Popover } from 'antd';
import CountUp from 'react-countup';

import FinancialSummary from '../../overViewpage/FinancialSummary';
import CashLiquidity from '../../overViewpage/CashLiquidityCards';
import ProfitLossSnapshotChart from '../../overViewpage/ProfitLossSnapshotChart';
import ReceivablesPayables from '../../overViewpage/ReceivablesPayables';
import PurchasesSalesOverview from '../../overViewpage/PurchasesSalesOverview';
import CommissionOverview from '../../overViewpage/CommissionOverview';
import SellOverview from '../../overViewpage/SellOverview';
import OpenTasksAlerts from '../../overViewpage/OpenTasksAlerts';
import ProductionOverview from '../../overViewpage/ProductionOverview';
import EmployeesOverview from '../../overViewpage/EmployeesOverview';
import BranchesOverview from '../../overViewpage/branchesOverview';
import { useAppTranslations } from '@/hooks/use-app-translations';


const { Content } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

const formatter = value => <CountUp end={value} separator="," />;

export default function FinancialPeriod({ data }) {
  const { darkmode } = useAppTranslations();

  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#333';
  const today = new Date();
  const todayDate = today.toLocaleDateString();
  const monthDate = today.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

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
        <Content style={{ padding: 16 }}>
          {/* KPI TOP */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={6}>
              <Popover content="Balance at the start of today before any transactions." title="Today Opening Balance">
                <Card>
                  <Statistic
                    title={`Today Opening Balance (${todayDate})`}
                    value={data?.todayOpening || 0}
                    formatter={formatter}
                    style={{ color: textColor }}
                  />
                </Card>
              </Popover>
            </Col>

            <Col xs={24} sm={6}>
              <Popover content="Balance after all today's transactions." title="Today Closing Balance">
                <Card>
                  <Statistic
                    title={`Today Closing Balance (${todayDate})`}
                    value={data?.todayClosing || 0}
                    formatter={formatter}
                    style={{ color: textColor }}
                  />
                </Card>
              </Popover>
            </Col>

            <Col xs={24} sm={6}>
              <Popover content="Balance at the beginning of the current month." title="Month Opening Balance">
                <Card>
                  <Statistic
                    title={`Month Opening Balance (${monthDate})`}
                    value={data?.monthOpening || 0}
                    formatter={formatter}
                    style={{ color: textColor }}
                  />
                </Card>
              </Popover>
            </Col>

            <Col xs={24} sm={6}>
              <Popover content="Current balance after all transactions this month." title="Month Closing Balance">
                <Card>
                  <Statistic
                    title={`Month Closing Balance (${monthDate})`}
                    value={data?.monthClosing || 0}
                    formatter={formatter}
                    style={{ color: textColor }}
                  />
                </Card>
              </Popover>
            </Col>
          </Row>

          {/* FINANCIAL SUMMARY + CHART */}
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} lg={6}>
              <FinancialSummary darkmode={darkmode} data={data?.financialSummary} />
            </Col>
            <Col xs={24} lg={18}>
              <ProfitLossSnapshotChart darkmode={darkmode} data={data?.profitLoss} />
            </Col>
          </Row>

          <ReceivablesPayables darkmode={darkmode} data={data?.receivablesPayables} />

          {/* SINGLE FULL WIDTH */}
          <Row style={{ marginTop: 16 }}>
            <Col span={24}>
              <CashLiquidity darkmode={darkmode} data={data?.cashLiquidity} />
            </Col>
          </Row>

          {/* DOUBLE COLUMNS */}
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} lg={6}>
              <PurchasesSalesOverview darkmode={darkmode} data={data?.purchasesSales} />
            </Col>
            <Col xs={24} lg={6}>
              <CommissionOverview darkmode={darkmode} data={data?.commission} />
            </Col>
            <Col xs={24} lg={6}>
              <SellOverview darkmode={darkmode} data={data?.sellOverview} />
            </Col>
            <Col xs={24} lg={6}>
              <EmployeesOverview darkmode={darkmode} data={data?.employees} />
            </Col>
          </Row>

          {/* TASKS + PRODUCTION */}
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} lg={12}>
              <OpenTasksAlerts darkmode={darkmode} data={data?.openTasks} />
            </Col>
            <Col xs={24} lg={12}>
              <ProductionOverview darkmode={darkmode} data={data?.production} />
            </Col>
          </Row>

          {/* BRANCHES */}
          <Row style={{ marginTop: 16 }}>
            <Col span={24}>
              <BranchesOverview darkmode={darkmode} data={data?.branches} />
            </Col>
          </Row>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}