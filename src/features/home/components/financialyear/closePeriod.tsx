// @ts-nocheck
"use client";
// @ts-nocheck

import {
  Card,
  List,
  Tag,
  Button,
  Typography,
  Space,
  Divider,
  Progress,
  Popover,
  Alert,
  message
} from "antd";

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
  InfoCircleOutlined
} from "@ant-design/icons";

import { useState, useEffect, useRef, useMemo } from "react";

const { Title, Text } = Typography;

export default function ClosePeriodValidation({ periodId, onClose }) {

  // لیست کامل Validationها بر اساس ACCA
  const validationTemplate = [
    { key:"transactions", title:"ثبت اسناد حسابداری", guide:"تمامی اسناد حسابداری ثبت شده باشند.", type:"auto", friendlyReason:"برخی اسناد حسابداری ثبت نشده‌اند. لطفاً بررسی و ثبت کنید."},
    { key:"approval", title:"تایید تراکنش‌ها توسط مدیر", guide:"تراکنش‌ها باید تایید شوند.", type:"manual", friendlyReason:"برخی تراکنش‌ها توسط مدیر تایید نشده‌اند. لطفاً تایید دستی انجام دهید."},
    { key:"trial", title:"تراز آزمایشی", guide:"جمع بدهکار و بستانکار باید برابر باشد.", type:"auto", friendlyReason:"تراز آزمایشی برابر نیست. لطفاً اصلاح کنید."},
    { key:"bank", title:"تطبیق بانکی", guide:"حساب بانکی بررسی شود.", type:"manual", friendlyReason:"تطبیق بانکی کامل نشده است. موجودی‌ها را کنترل کنید."},
    { key:"receivable", title:"بررسی دریافتنی‌ها", guide:"مبالغ دریافتنی بررسی شوند.", type:"manual", friendlyReason:"برخی دریافتنی‌ها بررسی نشده‌اند. لطفاً اصلاح کنید."},
    { key:"payable", title:"بررسی پرداختنی‌ها", guide:"مبالغ پرداختنی بررسی شوند.", type:"manual", friendlyReason:"برخی پرداختنی‌ها بررسی نشده‌اند. لطفاً اصلاح کنید."},
    { key:"inventory", title:"ارزیابی موجودی", guide:"موجودی انبار بررسی شود.", type:"manual", friendlyReason:"موجودی انبار کامل بررسی نشده است. لطفاً کنترل کنید."},
    { key:"depreciation", title:"ثبت استهلاک", guide:"استهلاک ثبت شده باشد.", type:"auto", friendlyReason:"استهلاک برخی دارایی‌ها ثبت نشده است. لطفاً ثبت کنید."},
    { key:"profit", title:"محاسبه سود", guide:"سود و زیان محاسبه شود.", type:"auto", friendlyReason:"سود و زیان محاسبه نشده است. لطفاً بررسی کنید."},
    { key:"carry", title:"آماده‌سازی مانده افتتاحیه", guide:"مانده‌ها برای دوره بعد آماده باشند.", type:"auto", friendlyReason:"مانده افتتاحیه آماده نیست. لطفاً انتقال را تکمیل کنید."},
    { key:"taxes", title:"بررسی مالیات‌ها", guide:"مالیات‌ها محاسبه و ثبت شوند.", type:"manual", friendlyReason:"برخی مالیات‌ها ثبت نشده‌اند. لطفاً بررسی و ثبت کنید."},
    { key:"fixedAssets", title:"بررسی دارایی‌های ثابت", guide:"دارایی‌های ثابت به‌روز باشند.", type:"manual", friendlyReason:"دارایی‌های ثابت کامل بررسی نشده‌اند. لطفاً اصلاح کنید."},
    { key:"prepayments", title:"بررسی پیش‌پرداخت‌ها", guide:"پیش‌پرداخت‌ها بررسی شوند.", type:"manual", friendlyReason:"پیش‌پرداخت‌ها بررسی نشده‌اند. لطفاً اصلاح کنید."}
  ];

  const [checks, setChecks] = useState([]);
  const cancelled = useRef(false);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  // محاسبه پیشرفت
  const progress = useMemo(() => {
    if (checks.length === 0) return 0;
    const completed = checks.filter(c => c.status === "passed").length;
    return Math.round((completed / checks.length) * 100);
  }, [checks]);

  // اجرای شبیه‌سازی Validation
  useEffect(() => {
    setChecks(validationTemplate.map(v => ({ ...v, status: "pending", reason: "" })));
    cancelled.current = false;

    const runValidations = async () => {
      for (let i = 0; i < validationTemplate.length; i++) {
        if (cancelled.current) break;
        const item = validationTemplate[i];

        if (item.type === "manual") {
          setChecks(prev => {
            const u = [...prev];
            u[i] = { ...u[i], status: "manual", reason: "" };
            return u;
          });
          continue;
        }

        setChecks(prev => {
          const u = [...prev];
          u[i] = { ...u[i], status: "checking", reason: "" };
          return u;
        });

        await sleep(400);

        const result = Math.random() > 0.3; // شبیه‌سازی 70% passed
        const reason = result ? "" : item.friendlyReason;

        setChecks(prev => {
          const u = [...prev];
          u[i] = { ...u[i], status: result ? "passed" : "failed", reason };
          return u;
        });
      }
    };

    runValidations();
    return () => { cancelled.current = true; }
  }, [periodId]);

  // تایید دستی
  const confirmManual = (key) => {
    setChecks(prev => prev.map(c => c.key === key ? { ...c, status: "passed", reason: "" } : c));
    message.success("تایید ثبت شد");
  };

  // علامت گذاری به عنوان حل شده
  const markAsResolved = (key) => {
    setChecks(prev => prev.map(c => c.key === key ? { ...c, status: "passed", reason: "" } : c));
    message.success("موارد مشکل‌دار علامت‌گذاری شد");
  };

  const allPassed = checks.every(c => c.status === "passed");

  const closePeriod = () => {
    if (!allPassed) {
      message.error("تمام موارد بررسی باید تکمیل شوند.");
      return;
    }
    message.success("دوره مالی بسته شد");
    onClose?.({ closed: true, periodId });
  };

  const cancel = () => onClose?.({ closed: false, periodId });

  return (
    <Card style={{ padding: 16,borderRadius: 8  }} >
   
      <Progress percent={progress} size="small" strokeColor="#5b8ff9" style={{ marginBottom: 12 }} />

      <List
        size="small"
        dataSource={checks}
        renderItem={(item) => {
          const icon =
            item.status === "checking" ? <LoadingOutlined/> :
            item.status === "passed" ? <CheckCircleOutlined style={{ color: "#5b8ff9" }}/> :
            item.status === "failed" ? <CloseCircleOutlined style={{ color: "#ff4d4f" }}/> :
            <InfoCircleOutlined/>;

          return (
            <List.Item
              style={{ background: "#f9f9f9", borderRadius: 6, marginBottom: 6, padding: "10px 12px" }}
              actions={[
                item.status === "passed" ? <Tag color="#5b8ff9">تایید شد</Tag> : null,
                item.status === "manual" ? (
                  <Button size="small" type="primary" onClick={() => confirmManual(item.key)}>
                    تایید دستی
                  </Button>
                ) : null
              ]}
            >
              <Space orientation="vertical" style={{ width: "100%" }}>
                <Space>
                  {icon}
                  <Text strong>{item.title}</Text>
                  <Popover content={item.guide}>
                    <InfoCircleOutlined/>
                  </Popover>
                </Space>

                {item.status === "manual" && (
                  <Alert type="info" showIcon title="نیاز به تایید دستی دارد" style={{ marginTop: 6 }} />
                )}

                {item.status === "failed" && item.reason && (
                  <Space orientation="vertical" style={{ width: "100%" }}>
                    <Alert type="error" showIcon title={item.reason} style={{ marginTop: 6 }} />
                    <Button size="small" type="default" onClick={() => markAsResolved(item.key)}>
                      Mark as Resolved
                    </Button>
                  </Space>
                )}
              </Space>
            </List.Item>
          );
        }}
      />

      <Divider/>
      <Space style={{ width: "100%", justifyContent: "flex-end" }}>
        <Button onClick={cancel}>انصراف</Button>
        <Button type="primary" disabled={!allPassed} onClick={closePeriod}>بستن دوره</Button>
      </Space>
    </Card>
  );
}