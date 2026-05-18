// @ts-nocheck
"use client";
// @ts-nocheck
// AddShareAction.jsx
// Purpose: Action component for increasing shareholder shares (افزایش سهام)

// import { getFundSources, getFundSourceBalance } from "../../../services/dividendService";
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
  Table,
  Steps,
  Skeleton,
} from "antd";
import { InfoCircleOutlined, DollarCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getFundSources,
  getFundSourceBalance,
} from "../../../services/dividendService";
import { addShare } from "../../../services/addShareService";

// Persian/Dari popover texts
const popovers = {
  capital: "مقدار سرمایه جدیدی که سهام دار اضافه می‌کند.",
  fundSource: "پول جدید باید به کدام حساب یا صندوق واریز شود؟",
  fundBalance: "موجودی فعلی این منبع پول بعد از افزایش.",
  date: "تاریخ افزایش سهام را انتخاب کنید.",
  percent: "درصد جدید سهام (نباید کمتر از قبلی باشد)",
};

// ACCA logic explanation (max 2 lines)
const accaNote =
  "افزایش سهام باید با سرمایه جدید و درصد معتبر صورت گیرد. نباید درصد کمتر از قبلی باشد.";

export default function AddShareAction({ shareholderId, profile, onSuccess }) {
  console.log(
    "AddShareAction rendered with shareholderId:",
    shareholderId,
    "prevPercent:",
    profile.share,
  );
  const prevPercent = parseFloat(profile.share) || 0;
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New capital amount
  const [capital, setCapital] = useState(0);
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
  const steps = [{ title: "اطلاعات افزایش" }, { title: "تایید نهایی" }];

  const reviewData = [
    {
      key: "currentCapital",
      title: "سرمایه فعلی",
      value: `${(profile.capital ? parseFloat(profile.capital) : 0).toLocaleString()} AFN`,
    },
    {
      key: "newCapital",
      title: "سرمایه جدید",
      value: `${capital.toLocaleString()} AFN`,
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
      title: "تاریخ افزایش",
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
        setLiveFundBalance((balanceRes.balance || 0) + capital);
      } catch {
        setFundBalance(0);
        setLiveFundBalance(capital);
      }
    };
    fetchBalance();
  }, [selectedFundSource, capital]);

  // Live validation
  useEffect(() => {
    // Error if percent < prevPercent
    if (percent < prevPercent) {
      setInputError(`درصد جدید نباید کمتر از درصد قبلی  (${prevPercent})باشد.`);
    } else if (capital < 0) {
      setInputError("مقدار سرمایه نمی‌تواند منفی باشد.");
    } else if (percent > 100) {
      setInputError("درصد نمی‌تواند بیشتر از 100 باشد.");
    } else {
      setInputError("");
    }
  }, [capital, percent, prevPercent]);

  // Handlers
  const handleCapitalChange = (value) => {
    if (typeof value !== "number" || isNaN(value)) {
      setCapital(0);
      return;
    }
    setCapital(value);
  };

  const handleFundSourceChange = (value) => {
    setSelectedFundSource(value);
  };

  const handleDateChange = (date) => {
    setDate(date);
  };

  const handlePercentChange = (value) => {
    value > 100
      ? setInputError("درصد نمی‌تواند بیشتر از 100 باشد.")
      : setPercent(value);

    if (typeof value !== "number" || isNaN(value)) {
      setPercent(prevPercent);
      return;
    }
    setPercent(value);
  };

  const handleNextStep = () => {
    if (capital <= 0) {
      message.error("مقدار سرمایه باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (percent < prevPercent) {
      message.error("درصد جدید نباید کمتر از درصد قبلی باشد");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setCurrentStep(1);
  };

  const handleSubmit = async () => {
    if (!capital || capital <= 0) {
      message.error("مقدار سرمایه باید بیشتر از صفر باشد");
      return;
    }
    if (!selectedFundSource) {
      message.error("لطفا منبع پول را انتخاب کنید");
      return;
    }
    if (percent < prevPercent) {
      message.error("درصد جدید نباید کمتر از درصد قبلی باشد");
      return;
    }
    if (inputError) {
      message.error(inputError);
      return;
    }
    setSubmitting(true);
    try {
      await addShare({
        shareholderId,
        capital,
        percent,
        fundSourceId: selectedFundSource,
        date: date.format("YYYY-MM-DD"),
      });
      message.success("افزایش سهام موفقانه ثبت شد");
      setCapital(0);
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
    <div className="flex flex-col gap-6 w-full max-w-xl mx-auto">
      <Steps
        current={currentStep}
        items={steps}
        size="small"
        className=" p-4 "
      />

      {currentStep === 0 ? (
        <>
          <div className="flex gap-4 justify-between flex-col">
            <Alert
              title={`سرمایه فعلی: ${(profile.capital ? parseFloat(profile.capital) : 0).toLocaleString()} AFN`}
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
              title={
                <span>
                  منبع پول
                  <Popover content={popovers.fundSource}>
                    <InfoCircleOutlined className="ml-2 text-blue-500" />
                  </Popover>
                </span>
              }
              type="inner" size="small"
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

          <Card title="جزئیات افزایش سهام" type="inner" size="small">
            <div className="flex justify-between gap-4">
              <div className="w-full flex flex-col gap-4">
                <label htmlFor="capital">مقدار سرمایه جدید</label>
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  name="capital"
                  onChange={handleCapitalChange}
                  placeholder="مقدار سرمایه جدید را وارد کنید"
                />
                {profile.capital > capital && ( 

                  <Alert title="توجه!مقدار سرمایه جدید باید بیشتر از سرمایه فعلی باشد" />
                )}
                <label htmlFor="percent">درصد جدید سهام</label>
                <InputNumber
                  style={{ width: "100%" }}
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
        <Card title="بازبینی نهایی" type="inner" size="small">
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
              submitting || !capital || !selectedFundSource || !!inputError || (profile.capital > capital)
            }
          >
            مرحله بعد
          </Button>
        ) : (
          <Button
            type="primary"
            className="w-full"
            loading={submitting}
            onClick={handleSubmit}
            icon={<DollarCircleOutlined />}
            disabled={submitting}
          >
            تایید افزایش
          </Button>
        )}
      </div>
    </div>
  );
}
