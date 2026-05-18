// @ts-nocheck
"use client";
// @ts-nocheck
// DividendAction.jsx
// Purpose: Action component for shareholder dividend payment (پرداخت مفاد)

import React, { useState, useEffect } from "react";
import {
  Card,
  InputNumber,
  Button,
  Select,
  DatePicker,
  Popover,
  message,
  Alert,
  Skeleton,
  Table,
  Steps,
} from "antd";
import { InfoCircleOutlined, DollarCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getShareholderDividend,
  payDividend,
  getFundSources,
  getFundSourceBalance,
} from "../../../services/dividendService";

// Persian/Dari popover texts
const popovers = {
  dividend: "مقدار مفاد قابل پرداخت برای این سهام دار",
  amount:
    "مقدار پولی که می‌خواهید به سهام دار بدهید (نباید بیشتر از مفاد باشد)",
  fundSource: "از کدام حساب یا صندوق می‌خواهید پول پرداخت کنید؟",
  fundBalance: "موجودی فعلی این منبع پول",
  date: "تاریخ پرداخت مفاد را انتخاب کنید",
};

// ACCA logic explanation (max 2 lines)
const accaNote =
  "پرداخت مفاد باید فقط از مفاد قابل توزیع و منابع معتبر صورت گیرد. نباید حساب یا صندوق منفی شود.";

export default function DividendAction({ shareholderId, onSuccess }) {
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Shareholder dividend info (original from backend)
  const [dividend, setDividend] = useState(0);
  // Withdrawal amount
  const [amount, setAmount] = useState(0);
  // Fund sources (wallets/accounts)
  const [fundSources, setFundSources] = useState([]);
  const [selectedFundSource, setSelectedFundSource] = useState(null);
  const [fundBalance, setFundBalance] = useState(0);
  // Local state for live-updating remaining values
  const [liveDividend, setLiveDividend] = useState(0);
  const [liveFundBalance, setLiveFundBalance] = useState(0);
  // Error state for negative values
  const [inputError, setInputError] = useState("");

  // Date
  const [date, setDate] = useState(dayjs());

  // Step wizard
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [{ title: "اطلاعات پرداخت" }, { title: "بازبینی" }];

  const reviewData = [
    {
      key: "dividend",
      title: "مقدار مفاد قابل پرداخت",
      value: dividend.toLocaleString(),
    },
    {
      key: "amount",
      title: "مقدار پرداخت",
      value: amount.toLocaleString(),
    },
    {
      key: "fundSource",
      title: "منبع پرداخت",
      value:
        fundSources.find((src) => src.id === selectedFundSource)?.name || "-",
    },
    {
      key: "fundBalance",
      title: "موجودی قبل از پرداخت",
      value: fundBalance.toLocaleString(),
    },
    {
      key: "newBalance",
      title: "موجودی بعد از پرداخت",
      value: liveFundBalance.toLocaleString(),
    },
    {
      key: "remainingDividend",
      title: "مقدار مفاد باقی‌مانده",
      value: liveDividend.toLocaleString(),
    },
    {
      key: "date",
      title: "تاریخ پرداخت",
      value: date.format("YYYY-MM-DD"),
    },
  ];

  const [submitting, setSubmitting] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const dividendRes = await getShareholderDividend(shareholderId);
        setDividend(dividendRes.amount || 0);
        setLiveDividend(dividendRes.amount || 0);
        const sourcesRes = await getFundSources();
        setFundSources(sourcesRes || []);
        if (sourcesRes && sourcesRes.length > 0) {
          setSelectedFundSource(sourcesRes[0].id);
        }
      } catch (err) {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [shareholderId]);

  // Fetch fund source balance when changed
  useEffect(() => {
    if (!selectedFundSource) {
      setFundBalance(0);
      setLiveFundBalance(0);
      return;
    }
    const fetchBalance = async () => {
      try {
        const balanceRes = await getFundSourceBalance(selectedFundSource);
        setFundBalance(balanceRes.balance || 0);
        setLiveFundBalance(balanceRes.balance || 0);
      } catch {
        setFundBalance(0);
        setLiveFundBalance(0);
      }
    };
    fetchBalance();
  }, [selectedFundSource]);

  // Live validation
  // Live update remaining values and error state
  useEffect(() => {
    const newLiveDividend = dividend - amount;
    const newLiveFundBalance = fundBalance - amount;
    setLiveDividend(newLiveDividend);
    setLiveFundBalance(newLiveFundBalance);
    // Error if any value < 0
    if (amount < 0) {
      setInputError("مقدار پرداخت نمی‌تواند منفی باشد");
    } else if (newLiveDividend < 0) {
      setInputError("مقدار پرداخت بیشتر از مفاد است");
    } else if (newLiveFundBalance < 0) {
      setInputError("مقدار پرداخت بیشتر از موجودی منبع پول است");
    } else {
      setInputError("");
    }
  }, [amount, dividend, fundBalance]);

  // Handlers
  const handleAmountChange = (value) => {
    // Allow only numbers >= 0
    if (typeof value !== "number" || isNaN(value)) {
      setAmount(0);
      return;
    }
    setAmount(value);
  };

  const handleFundSourceChange = (value) => {
    setSelectedFundSource(value);
  };

  const handleDateChange = (date) => {
    setDate(date);
  };

  const handleNextStep = () => {
    if (amount <= 0) {
      message.error("مقدار پرداخت باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setCurrentStep(1);
  };

  const handleSubmit = async () => {
    if (!amount || amount <= 0) {
      message.error("مقدار پرداخت باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setSubmitting(true);
    try {
      await payDividend({
        shareholderId,
        amount,
        fundSourceId: selectedFundSource,
        date: date.format("YYYY-MM-DD"),
      });
      message.success("پرداخت مفاد موفقانه انجام شد");
      setAmount(0);
      const dividendRes = await getShareholderDividend(shareholderId);
      setDividend(dividendRes.amount || 0);
      setLiveDividend(dividendRes.amount || 0);
      const balanceRes = await getFundSourceBalance(selectedFundSource);
      setFundBalance(balanceRes.balance || 0);
      setLiveFundBalance(balanceRes.balance || 0);
      setCurrentStep(0);
      if (onSuccess) onSuccess();
    } catch (err) {
      message.error("پرداخت انجام نشد");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=800,height=600");
    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8" />
        <title>گزارش پرداخت مفاد</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            direction: rtl;
            margin: 20px;
            background: #ffffff;
            color: #333;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #1890ff;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #1890ff;
            margin: 0;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-section {
            margin-bottom: 30px;
          }
          .info-section h2 {
            color: #1890ff;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
            margin-bottom: 15px;
            font-size: 18px;
          }
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
          }
          .info-item {
            display: flex;
            justify-content: space-between;
            padding: 12px 14px;
            border: 1px solid #e8e8e8;
            border-radius: 6px;
            background: #f8fbff;
          }
          .info-label {
            font-weight: bold;
          }
          .info-value {
            color: #1890ff;
            font-weight: 600;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .signature-section {
            display: flex;
            justify-content: space-between;
            margin-top: 40px;
          }
          .signature-box {
            width: 30%;
            text-align: center;
            border-top: 1px solid #333;
            padding-top: 10px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>گزارش پرداخت مفاد</h1>
          <p>تاریخ گزارش: ${new Date().toLocaleDateString("fa-IR")}</p>
          <p>کد سهام‌دار: ${shareholderId}</p>
        </div>

        <div class="info-section">
          <h2>جزئیات پرداخت</h2>
          <div class="info-grid">
            ${reviewData
              .map(
                (item) => `
              <div class="info-item">
                <span class="info-label">${item.title}:</span>
                <span class="info-value">${item.value}</span>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>

        <div class="info-section">
          <h2>نکات حسابداری (ACCA)</h2>
          <p style="background: #f0f8ff; padding: 15px; border-radius: 6px; border-left: 4px solid #1890ff;">
            ${accaNote}
          </p>
        </div>

        <div class="signature-section">
          <div class="signature-box"><p>امضای مدیر</p></div>
          <div class="signature-box"><p>امضای سهام‌دار</p></div>
          <div class="signature-box"><p>امضای حسابدار</p></div>
        </div>

        <div class="footer">
          <p>این گزارش توسط سیستم مدیریت کلیک تولید شده است.</p>
          <p>زمان تولید: ${new Date().toLocaleString("fa-IR")}</p>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.onload = function () {
      printWindow.print();
      printWindow.close();
    };
  };

  // Render
  if (loading) {
    return (
      <>
        <Skeleton active paragraph={{ rows: 10 }} />
      </>
    );
  }
  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-xl mx-auto">
      <Steps
        current={currentStep}
        items={steps}
        size="small"
        className="p-4 "
      />

      {currentStep === 0 ? (
        <>
          <div className="flex gap-4 justify-between flex-col">
            <Alert
              title={`مقدار مفاد که باید پرداخت شود: ${dividend.toLocaleString()}`}
            />
            <Alert
              className="text-xs mt-2 text-gray-500"
              type="info"
              title={`موجودی منبع: ${Math.min(dividend, fundBalance).toLocaleString()}  |    موجودی جدید منبع:  ${liveFundBalance.toLocaleString()}`}
            />
            {inputError && (
              <Alert
                type="error"
                className="text-red-500 text-xs mt-1"
                showIcon
                title={inputError}
              />
            )}

            <Card
              type="inner"
              size="small"
              title={
                <span>
                  منبع پول
                  <Popover content={popovers.fundSource}>
                    <InfoCircleOutlined className="ml-2 text-blue-500" />
                  </Popover>
                </span>
              }
              className="bg-blue-50 w-full"
            >
              <Select
                value={selectedFundSource}
                onChange={handleFundSourceChange}
                className="w-full"
                placeholder="منبع پول را انتخاب کنید"
              >
                {fundSources &&
                  fundSources.map((src) => (
                    <Select.Option key={src.id} value={src.id}>
                      {src.name}
                    </Select.Option>
                  ))}
              </Select>
            </Card>
          </div>

          <div className="flex justify-between gap-4">
            <div className="w-full flex flex-col gap-4">
              <Card title="جزئیات پرداخت مفاد" type="inner" size="small">
                <label htmlFor="amount">مقدار پرداخت</label>
                <InputNumber
                  style={{ width: "100%", marginBottom: "16px" }}
                  min={0}
                  name="amount"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="مقدار پرداخت را وارد کنید"
                />

                <DatePicker
                  value={date}
                  onChange={handleDateChange}
                  className="w-full"
                  format="YYYY-MM-DD"
                />
              </Card>
            </div>
          </div>
        </>
      ) : (
        <Card title="تایید پرداخت" className="" type="inner" size="small">
          <Table
            columns={[
              {
                title: "شرح",
                dataIndex: "title",
                key: "title",
                render: (text) => <strong>{text}</strong>,
                width: "45%",
              },
              {
                title: "مقدار",
                dataIndex: "value",
                key: "value",
                width: "55%",
              },
            ]}
            dataSource={reviewData}
            pagination={false}
            showHeader={false}
            size="small"
            rowKey="key"
            bordered
          />
        </Card>
      )}

      <div className="flex justify-between gap-3">
        {currentStep > 0 && (
          <Button onClick={() => setCurrentStep(0)}>بازگشت به ویرایش</Button>
        )}

        {currentStep === 0 ? (
          <Button
            style={{width:"100%"}}
            type="primary"
            loading={submitting}
            onClick={handleNextStep}
            icon={<DollarCircleOutlined />}
            disabled={
              submitting || !amount || !selectedFundSource || !!inputError
            }
          >
            مرحله بعد
          </Button>
        ) : (
          <div className="flex flex gap-3 w-full">
            <Button
              type="primary"
              className="w-full"
              loading={submitting}
              onClick={handleSubmit}
              icon={<DollarCircleOutlined />}
              disabled={submitting}
            >
              تایید پرداخت
            </Button>
            <Button
              type="dashed"
              className="w-full"
              onClick={handlePrint}
              disabled={submitting}
            >
              چاپ و ذخیره
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
