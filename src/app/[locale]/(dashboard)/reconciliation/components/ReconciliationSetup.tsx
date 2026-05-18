// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import {
  Form,
  Select,
  Button,
  InputNumber,
  DatePicker,
  Tooltip,
  Space,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { RangePicker } = DatePicker;

// ReconciliationSetup: UI form to select account type, account, date range, opening balances
const ReconciliationSetup = ({
  accountType,
  setAccountType,
  accounts,
  loadingAccounts,
  accountId,
  setAccountId,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  openingBalanceSystem,
  setOpeningBalanceSystem,
  openingBalanceExternal,
  setOpeningBalanceExternal,
  onApply,
}) => {
  const [form] = Form.useForm();

  const onFinish = (values) => {
    setAccountType(values.accountType);
    setAccountId(values.accountId);
    if (values.range && values.range.length === 2) {
      setFromDate(values.range[0].format("YYYY-MM-DD"));
      setToDate(values.range[1].format("YYYY-MM-DD"));
    } else {
      setFromDate(null);
      setToDate(null);
    }
    setOpeningBalanceSystem(values.openingBalanceSystem || 0);
    setOpeningBalanceExternal(values.openingBalanceExternal || 0);
    if (onApply) onApply();
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{ openingBalanceSystem, openingBalanceExternal }}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Form.Item
          name="accountType"
          label={
            <span>
              نوع حساب{" "}
              <Tooltip title="انتخاب نوع حساب: بانک، نقد، دفتر کل">
                <InfoCircleOutlined className="ml-2" />
              </Tooltip>
            </span>
          }
          rules={[{ required: true, message: "نوع حساب را انتخاب کنید" }]}
        >
          <Select
            placeholder="نوع حساب"
            value={accountType}
            onChange={(val) => setAccountType(val)}
            options={[
              { value: "bank", label: "Bank / بانک" },
              { value: "cash", label: "Cash / نقد" },
              { value: "ledger", label: "Ledger / دفتر کل" },
              { value: "customer", label: "Customer / مشتری" },
              { value: "supplier", label: "Supplier / تامین‌کننده" },
              { value: "employee", label: "Employee / کارمند" },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="accountId"
          label={
            <span>
              حساب{" "}
              <Tooltip title="این پول مربوط به کدام بخش است">
                <InfoCircleOutlined className="ml-2" />
              </Tooltip>
            </span>
          }
          rules={[{ required: true, message: "حساب را انتخاب کنید" }]}
        >
          <Select
            placeholder={loadingAccounts ? "در حال بارگذاری..." : "انتخاب حساب"}
            loading={loadingAccounts}
            value={accountId}
            onChange={(val) => setAccountId(val)}
            options={(accounts || []).map((a) => ({
              value: a.id,
              label: a.name,
            }))}
          />
        </Form.Item>

        <Form.Item name="range" label="بازه تاریخ">
          <RangePicker className="w-full" />
        </Form.Item>

        <Form.Item
          name="openingBalanceSystem"
          label={
            <span>
              Opening Balance (System){" "}
              <Tooltip title="موجودی سیستم در ابتدای دوره">
                <InfoCircleOutlined className="ml-2" />
              </Tooltip>
            </span>
          }
        >
          <InputNumber className="w-full" min={-999999999} step={1} />
        </Form.Item>

        <Form.Item
          name="openingBalanceExternal"
          label={
            <span>
              Opening Balance (External){" "}
              <Tooltip title="موجودی دفترچه یا بانک خارجی">
                <InfoCircleOutlined className="ml-2" />
              </Tooltip>
            </span>
          }
        >
          <InputNumber className="w-full" min={-999999999} step={1} />
        </Form.Item>

        <div className="flex items-end">
          <Space>
            <Button type="primary" htmlType="submit">
              اعمال
            </Button>
            <Button
              onClick={() => {
                form.resetFields();
                setAccountId(null);
                setAccountType(null);
                setFromDate(null);
                setToDate(null);
              }}
            >
              ریست
            </Button>
          </Space>
        </div>
      </div>
    </Form>
  );
};

export default ReconciliationSetup;
