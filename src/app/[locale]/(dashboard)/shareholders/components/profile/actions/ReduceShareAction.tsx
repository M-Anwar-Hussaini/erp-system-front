// @ts-nocheck
// ReduceShareAction.jsx
// Purpose: Action component for reducing shares (کاهش سهام)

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
import { InfoCircleOutlined, MinusCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getFundSources,
  getFundSourceBalance,
} from "../../../services/dividendService";
import { reduceShare } from "../../../services/reduceShareService";

// ACCA: Reducing shares affects ownership and must be approved and logged
const accaNote =
  "کاهش سهام باید با کاهش سرمایه و درصد معتبر صورت گیرد. نباید درصد کمتر از صفر باشد و سرمایه منفی شود.";

export default function ReduceShareAction({
  shareholderId,
  profile,
  onSuccess,
}) {
  console.log(
    "ReduceShareAction rendered with shareholderId:",
    shareholderId,
    "prevPercent:",
    profile.share,
  );
  const prevPercent = parseFloat(profile.share) || 0;
  const currentCapital = parseFloat(profile.capital) || 0;

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Reduction capital amount
  const [reductionCapital, setReductionCapital] = useState(0);
  // Fund sources (wallets/accounts)
  const [fundSources, setFundSources] = useState([]);
  const [selectedFundSource, setSelectedFundSource] = useState(null);
  const [fundBalance, setFundBalance] = useState(0);
  // Local state for live-updating remaining fund balance
  const [liveFundBalance, setLiveFundBalance] = useState(0);
  // New percent
  const [percent, setPercent] = useState(prevPercent);
  // Error state for validation
  const [inputError, setInputError] = useState("");

  // Date
  const [date, setDate] = useState(dayjs());

  // Step wizard
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [{ title: "اطلاعات کاهش" }, { title: "بازبینی" }];

  const reviewData = [
    {
      key: "currentCapital",
      title: "سرمایه فعلی",
      value: `${currentCapital.toLocaleString()} AFN`,
    },
    {
      key: "reductionCapital",
      title: "مقدار کاهش سرمایه",
      value: `${reductionCapital.toLocaleString()} AFN`,
    },
    {
      key: "newCapital",
      title: "سرمایه جدید",
      value: `${(currentCapital - reductionCapital).toLocaleString()} AFN`,
    },
    {
      key: "prevPercent",
      title: "درصد قبلی",
      value: `${prevPercent}%`,
    },
    {
      key: "newPercent",
      title: "درصد جدید",
      value: `${percent}%`,
    },
    {
      key: "fundSource",
      title: "منبع پول",
      value:
        fundSources.find((src) => src.id === selectedFundSource)?.name || "-",
    },
    {
      key: "currentBalance",
      title: "موجودی فعلی منبع",
      value: `${fundBalance.toLocaleString()} AFN`,
    },
    {
      key: "newBalance",
      title: "موجودی جدید منبع",
      value: `${liveFundBalance.toLocaleString()} AFN`,
    },
    {
      key: "date",
      title: "تاریخ کاهش",
      value: date.format("YYYY-MM-DD"),
    },
  ];

  // Submitting state
  const [submitting, setSubmitting] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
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
  }, []);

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
        setLiveFundBalance((balanceRes.balance || 0) - reductionCapital);
      } catch {
        setFundBalance(0);
        setLiveFundBalance(-reductionCapital);
      }
    };
    fetchBalance();
  }, [selectedFundSource, reductionCapital]);

  // Live validation
  useEffect(() => {
    // Error if percent < 0 or > prevPercent
    if (percent < 0) {
      setInputError("درصد جدید نمی‌تواند منفی باشد.");
    } else if (percent >= prevPercent) {
      setInputError(
        `درصد جدید  سهام نباید بیشتر یا مساوی  درصد قبلی  سهام (${prevPercent}) باشد.`,
      );
    } else if (reductionCapital < 0) {
      setInputError("مقدار کاهش سرمایه نمی‌تواند منفی باشد.");
    } else if (reductionCapital > currentCapital) {
      setInputError("مقدار کاهش سرمایه نمی‌تواند بیشتر از سرمایه فعلی باشد.");
    } else if (liveFundBalance < 0) {
      setInputError("موجودی منبع پول کافی نیست.");
    } else {
      setInputError("");
    }
  }, [reductionCapital, percent, prevPercent, currentCapital, liveFundBalance]);

  // handle print (mock)
  const handleprint = () => {
    // Create a new window for printing
    const printWindow = window.open("", "_blank", "width=800,height=600");
    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <title>گزارش کاهش سهام</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            direction: rtl;
            margin: 20px;
            background: white;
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
            padding: 8px 12px;
            border: 1px solid #e8e8e8;
            border-radius: 4px;
            background: #fafafa;
          }
          .info-label {
            font-weight: bold;
            color: #333;
          }
          .info-value {
            color: #1890ff;
            font-weight: 500;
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
            margin-top: 50px;
          }
          .signature-box {
            width: 200px;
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
          <h1>گزارش کاهش سهام</h1>
          <p>تاریخ گزارش: ${new Date().toLocaleDateString("fa-IR")}</p>
          <p>کد سهام‌دار: ${shareholderId}</p>
        </div>

        <div class="info-section">
          <h2>اطلاعات کاهش سرمایه</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">سرمایه فعلی:</span>
              <span class="info-value">${currentCapital.toLocaleString()} AFN</span>
            </div>
            <div class="info-item">
              <span class="info-label">مقدار کاهش سرمایه:</span>
              <span class="info-value">${reductionCapital.toLocaleString()} AFN</span>
            </div>
            <div class="info-item">
              <span class="info-label">سرمایه جدید:</span>
              <span class="info-value">${(currentCapital - reductionCapital).toLocaleString()} AFN</span>
            </div>
            <div class="info-item">
              <span class="info-label">درصد قبلی:</span>
              <span class="info-value">${prevPercent}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">درصد جدید:</span>
              <span class="info-value">${percent}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">منبع پول:</span>
              <span class="info-value">${fundSources.find((src) => src.id === selectedFundSource)?.name || "-"}</span>
            </div>
            <div class="info-item">
              <span class="info-label">موجودی فعلی منبع:</span>
              <span class="info-value">${fundBalance.toLocaleString()} AFN</span>
            </div>
            <div class="info-item">
              <span class="info-label">موجودی جدید منبع:</span>
              <span class="info-value">${liveFundBalance.toLocaleString()} AFN</span>
            </div>
            <div class="info-item " style="grid-column: span 2;">
              <span class="info-label">تاریخ کاهش:</span>
              <span class="info-value">${date.format("YYYY-MM-DD")}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h2>نکات حسابداری (ACCA)</h2>
          <p style="background: #f0f8ff; padding: 15px; border-radius: 4px; border-left: 4px solid #1890ff;">
            ${accaNote}
          </p>
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <p>امضای مدیر</p>
          </div>
          <div class="signature-box">
            <p>امضای سهام‌دار</p>
          </div>
          <div class="signature-box">
            <p>امضای حسابدار</p>
          </div>
        </div>

        <div class="footer">
          <p>این گزارش توسط سیستم مدیریت کلیک تولید شده است.</p>
          <p>تاریخ و زمان تولید: ${new Date().toLocaleString("fa-IR")}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();

    // Wait for content to load then print
    printWindow.onload = function () {
      printWindow.print();
      printWindow.close();
    };
  };

  // Handlers
  const handleReductionCapitalChange = (value) => {
    if (typeof value !== "number" || isNaN(value)) {
      setReductionCapital(0);
      return;
    }
    setReductionCapital(value);
  };

  const handleFundSourceChange = (value) => {
    setSelectedFundSource(value);
  };

  const handleDateChange = (date) => {
    setDate(date);
  };

  const handlePercentChange = (value) => {
    if (typeof value !== "number" || isNaN(value)) {
      setPercent(prevPercent);
      return;
    }
    setPercent(value);
  };

  const handleNextStep = () => {
    if (reductionCapital <= 0) {
      message.error("مقدار کاهش سرمایه باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (percent > prevPercent) {
      message.error("درصد جدید نباید بیشتر از درصد قبلی باشد");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setCurrentStep(1);
  };

  const handleSubmit = async () => {
    if (!reductionCapital || reductionCapital <= 0) {
      message.error("مقدار کاهش سرمایه باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (percent > prevPercent) {
      message.error("درصد جدید نباید بیشتر از درصد قبلی باشد");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setSubmitting(true);
    try {
      await reduceShare({
        shareholderId,
        reductionCapital,
        percent,
        fundSourceId: selectedFundSource,
        date: date.format("YYYY-MM-DD"),
      });
      message.success("کاهش سهام موفقانه ثبت شد");
      setReductionCapital(0);
      setPercent(prevPercent);
      setCurrentStep(0);
      if (onSuccess) onSuccess();
    } catch (err) {
      message.error("ثبت انجام نشد");
    } finally {
      setSubmitting(false);
    }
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
    <div className="flex flex-col gap-6 w-full max-w-xl mx-auto print:not-print:">
      <Steps current={currentStep} items={steps} size="small" />

      {currentStep === 0 ? (
        <>
          <div className="flex gap-4 justify-between flex-col">
            <Alert
              title={`سرمایه فعلی: ${currentCapital.toLocaleString()} AFN`}
            />
            <Alert
              className="text-xs mt-2 text-gray-500"
              type="info"
              title={`موجودی فعلی منبع: ${fundBalance.toLocaleString()} AFN | موجودی جدید منبع: ${liveFundBalance.toLocaleString()} AFN`}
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
                  <Popover content="پول کاهش سرمایه به کدام حساب یا صندوق برداشت شود؟">
                    <InfoCircleOutlined className="ml-2 text-blue-500" />
                  </Popover>
                </span>
              }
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

          <Card title="جزئیات کاهش سهام" type="inner" size="small">
            <div className="flex justify-between gap-4">
              <div className="w-full flex flex-col gap-4">
                <label htmlFor="reductionCapital">مقدار کاهش سرمایه</label>
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  name="reductionCapital"
                  value={reductionCapital}
                  onChange={handleReductionCapitalChange}
                  placeholder="مقدار کاهش سرمایه را وارد کنید"
                />
                <label htmlFor="percent">درصد جدید سهام</label>
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  max={100}
                  name="percent"
                  value={percent}
                  onChange={handlePercentChange}
                  placeholder="درصد جدید سهام را وارد کنید"
                  addonAfter="%"
                />
                <DatePicker
                  value={date}
                  onChange={handleDateChange}
                  className="w-full"
                  format="YYYY-MM-DD"
                />
              </div>
            </div>
          </Card>
        </>
      ) : (
        <Card title="بازبینی نهایی" className="" type="inner" size="small">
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
            size="middle"
            rowKey="key"
            bordered
          /></Card>
      )}

      <div className="flex justify-between gap-3">
        {currentStep > 0 && (
          <Button onClick={() => setCurrentStep(0)}>بازگشت به ویرایش</Button>
        )}

        {currentStep === 0 ? (
          <Button
            style={{ width: "100%" }}
            type="primary"
            loading={submitting}
            onClick={handleNextStep}
            icon={<MinusCircleOutlined />}
            disabled={
              submitting ||
              !reductionCapital ||
              !selectedFundSource ||
              !!inputError
            }
          >
            مرحله بعد
          </Button>
        ) : (
          <div className="w-full flex justify-between gap-4">
            <Button
              style={{ width: "100%" }}
              type="primary"
              className="w-full"
              loading={submitting}
              onClick={handleSubmit}
              icon={<MinusCircleOutlined />}
              disabled={submitting}
            >
              تایید کاهش
            </Button>
            <Button
              style={{ width: "100%" }}
              type="dashed"
              className="w-full"
              loading={submitting}
              onClick={handleprint}
              icon={<MinusCircleOutlined />}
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
