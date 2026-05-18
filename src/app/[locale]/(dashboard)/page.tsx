// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import {
  Layout,
  Tabs,
  ConfigProvider,
  theme,
  Card,
  Button,
  Tour,
  Tooltip,
  Popover,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import OverviewPage from "@/features/home/pages/overView";
import { useAppTranslations } from "@/hooks/use-app-translations";
import BalanceSheetPage from "@/features/home/pages/balancesheet";
import ProfitAndLoss from "@/features/home/pages/ProfitandLoss";
import TrialBalance from "@/features/home/pages/trialBalance";
import CashFlowWidgets from "@/features/home/pages/chashFlow";
import FinancialYearComponent from "@/features/home/pages/financialYear";
import ChartOfAccounts from "@/features/home/pages/chartOfAccount";
import { Content } from "antd/es/layout/layout";

/* ===================================================== */
/* ======================= APP ========================== */
/* ===================================================== */

export default function FinancialReports() {
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [activeKey, setActiveKey] = useState("overview");
  const { darkmode } = useAppTranslations();

  const {
    token: { borderRadiusLG },
  } = theme.useToken();

  const tabs = [
    {
      key: "overview",
      label: (
        <Popover content="این صفحه خلاصه حساب‌ها و وضعیت مالی شما را نشان می‌دهد. می‌توانید سریع بفهمید چه مقدار دارایی و بدهی دارید.">
          <span>Overview</span>
        </Popover>
      ),
      component: <OverviewPage />,
    },

    {
      key: "balance-sheet",
      label: (
        <Popover content="ترازنامه نشان می‌دهد چه مقدار دارایی دارید و بدهی شما چقدر است. برای دیدن سلامت مالی شرکت مهم است.">
          <span>Balance Sheet</span>
        </Popover>
      ),
      component: <BalanceSheetPage />,
    },
    {
      key: "profit-loss",
      label: (
        <Popover content="صورت سود و زیان نشان می‌دهد در یک دوره چه مقدار درآمد و مصارف داشته‌اید. می‌توانید بفهمید سود کرده‌اید یا ضرر.">
          <span>Profit & Loss (P&L)</span>
        </Popover>
      ),
      component: <ProfitAndLoss />,
    },
    {
      key: "trial-balance",
      label: (
        <Popover content="تراز آزمایشی همه حساب‌ها و مانده‌های آنها را نشان می‌دهد. برای بررسی صحت حساب‌ها استفاده می‌شود.">
          <span>Trial Balance</span>
        </Popover>
      ),
      component: <TrialBalance />,
    },
    {
      key: "cash-flow",
      label: (
        <Popover content="جریان نقد نشان می‌دهد پول نقد وارد و خارج از شرکت چگونه است. این کمک می‌کند تا بدانید پول نقد کافی دارید یا نه.">
          <span>Cash Flow</span>
        </Popover>
      ),
      component: <CashFlowWidgets />,
    },
    {
      key: "financial-year",
      label: (
        <Popover content="سال مالی نشان می‌دهد دوره حسابداری فعلی چه زمانی شروع و پایان می‌یابد. برای ثبت سند و گزارشات مهم است.">
          <span>Financial Year</span>
        </Popover>
      ),
      component: <FinancialYearComponent />,
    },
    {
      key: "ChartOfAccount",
      label: (
        <Popover content="دفتر کل یا Chart of Accounts جایی است که تمام حساب‌ها و گروه‌ها را می‌توانید ببینید و مدیریت کنید.">
          <span>Chart of Accounts</span>
        </Popover>
      ),
      component: <ChartOfAccounts />,
    },
    {
      key: "tour-button",
      label: (
        <Tooltip title="راهنما">
          <Button
            type="text"
            icon={<InfoCircleOutlined />}
            onClick={() => setIsTourOpen(true)}
          />
        </Tooltip>
      ),
    },
  ];

  const tourSteps = [
    {
      title: "Overview",
      description:
        "High-level financial summary including KPIs, revenue, expenses, and net result.",
      target: () => document.querySelector("#overview-tab"),
    },
    {
      title: "Balance Sheet",
      description:
        "Statement of financial position showing Assets, Liabilities, and Equity.",
      target: () => document.querySelector("#balance-sheet-tab"),
    },
    {
      title: "Profit & Loss (P&L)",
      description:
        "Income statement summarizing revenue, cost of sales, and net profit.",
      target: () => document.querySelector("#profit-loss-tab"),
    },
    {
      title: "Trial Balance",
      description:
        "Verification report ensuring total debits equal total credits.",
      target: () => document.querySelector("#trial-balance-tab"),
    },
    {
      title: "Cash Flow",
      description: "Tracks operating, investing, and financing cash movements.",
      target: () => document.querySelector("#cash-flow-tab"),
    },
    {
      title: "Financial Year",
      description: "Manage fiscal periods and reporting boundaries.",
      target: () => document.querySelector("#financial-year-tab"),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#3678e2",
          colorBgBase: "#fff",
          borderRadius: 8,
        },
      }}
    >
      <Layout
        style={{
          minHeight: "100vh",
          background: "#fff",
        }}
      >
        {/* ================= CONTENT ================= */}
        <Content>
          <Tabs
            activeKey={activeKey}
            onChange={(key) => setActiveKey(key)}
            size="small"
            style={{ background: darkmode ? "#1f1f1f" : "#fff" }}
            items={tabs.map((tab) => ({
              key: tab.key,
              label: tab.label,
              children: tab.component,
            }))}
          />
        </Content>

        {/* ================= TOUR ================= */}
        <Tour
          open={isTourOpen}
          onClose={() => setIsTourOpen(false)}
          steps={tourSteps}
          onChange={(current) => {
            const stepKey = tabs[current]?.key;
            if (stepKey) {
              setActiveKey(stepKey);
            }
          }}
        />
      </Layout>
    </ConfigProvider>
  );
}
