// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import {
  Input,
  Form,
  Button,
  Space,
  Skeleton,
  message,
  Row,
  Col,
  Tooltip,
  Popconfirm,
  Tag,
} from "antd";
import {
  LinkOutlined,
  CopyOutlined,
  ReloadOutlined,
  DisconnectOutlined,
} from "@ant-design/icons";

// Minimal General settings page:
// - Company details (company name, address, invoice phone, WhatsApp)
// - WhatsApp QR (generated via public QR API)
// - Telegram linking via one-time token (token persisted in localStorage for demo)
// - User profile section at the bottom to edit name/email

export default function GeneralTab() {
  const [loading, setLoading] = useState(true);

  // Company details
  const [company, setCompany] = useState({
    name: "",
    address: "",
    invoicePhone: "",
    whatsapp: "",
  });
  const [savingCompany, setSavingCompany] = useState(false);

  // Telegram OTP linking
  const [tgToken, setTgToken] = useState("");
  const [tgLinked, setTgLinked] = useState(false);
  const [tgCreatedAt, setTgCreatedAt] = useState(null);

  // User profile
  const [user, setUser] = useState({
    name: "Admin User",
    email: "admin@example.com",
  });
  const [savingUser, setSavingUser] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const savedCompany = JSON.parse(
        localStorage.getItem("erp_company") || "null",
      );
      const savedTg = JSON.parse(localStorage.getItem("erp_tg") || "null");
      const savedUser = JSON.parse(localStorage.getItem("erp_user") || "null");

      if (savedCompany) setCompany(savedCompany);
      else
        setCompany({
          name: "My Production Co.",
          address: "Street 1, Kabul",
          invoicePhone: "+93700111222",
          whatsapp: "+93700111222",
        });

      if (savedTg) {
        setTgToken(savedTg.token || "");
        setTgLinked(!!savedTg.linked);
        setTgCreatedAt(savedTg.createdAt || null);
      }

      if (savedUser) setUser(savedUser);

      setLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const saveCompany = async (values) => {
    setSavingCompany(true);
    try {
      localStorage.setItem("erp_company", JSON.stringify(values));
      setCompany(values);
      message.success("Company details saved");
    } catch (e) {
      message.error("Save failed");
    } finally {
      setSavingCompany(false);
    }
  };

  const generateTgToken = () => {
    const token = Math.random().toString(36).slice(2, 10).toUpperCase();
    const createdAt = Date.now();
    const payload = { token, linked: false, createdAt };
    localStorage.setItem("erp_tg", JSON.stringify(payload));
    setTgToken(token);
    setTgLinked(false);
    setTgCreatedAt(createdAt);
    message.info("توکن یک‌بارمصرف ساخته شد");
  };

  const copyToken = async () => {
    if (!tgToken) {
      message.error("توکنی برای کپی وجود ندارد");
      return;
    }
    try {
      await navigator.clipboard.writeText(tgToken);
      message.success("توکن کپی شد");
    } catch (e) {
      message.error("کپی انجام نشد");
    }
  };

  const confirmTgLinked = () => {
    if (!tgToken) {
      message.error("ابتدا توکن تولید یا وارد کنید");
      return;
    }
    const payload = {
      token: tgToken,
      linked: true,
      createdAt: tgCreatedAt || Date.now(),
    };
    localStorage.setItem("erp_tg", JSON.stringify(payload));
    setTgLinked(true);
    setTgCreatedAt(payload.createdAt);
    message.success("اتصال تلگرام ثبت شد (نمایشی)");
  };

  const relinkTg = () => {
    const token = Math.random().toString(36).slice(2, 10).toUpperCase();
    const createdAt = Date.now();
    const payload = { token, linked: false, createdAt };
    localStorage.setItem("erp_tg", JSON.stringify(payload));
    setTgToken(token);
    setTgLinked(false);
    setTgCreatedAt(createdAt);
    message.info("توکن جدید ساخته شد؛ آن را در تلگرام وارد و سپس تایید کنید.");
  };

  const unlinkTg = () => {
    localStorage.removeItem("erp_tg");
    setTgToken("");
    setTgLinked(false);
    setTgCreatedAt(null);
    message.success("ارتباط تلگرام قطع شد");
  };

  const saveUser = async (values) => {
    setSavingUser(true);
    try {
      localStorage.setItem("erp_user", JSON.stringify(values));
      setUser(values);
      message.success("Profile saved");
    } catch (e) {
      message.error("Save failed");
    } finally {
      setSavingUser(false);
    }
  };

  const whatsappQrSrc = (phone) => {
    if (!phone) return "";
    const digits = phone.replace(/[^0-9+]/g, "");
    const waLink = `https://wa.me/${encodeURIComponent(digits)}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(waLink)}`;
  };

  if (loading)
    return (
      <div className="p-6">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold mb-4">تنظیمات عمومی</h1>

      <div className="mb-6 border border-gray-200 rounded p-4">
        <h3 className="mb-3 font-medium">مشخصات کسب‌وکار</h3>
        <Form
          layout="vertical"
          initialValues={company}
          onFinish={saveCompany}
          preserve={false}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="نام کسب‌وکار"
                rules={[{ required: true }]}
              >
                <Input placeholder="نام شرکت" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="invoicePhone"
                label="تلفن صورتحساب (نمایش در فاکتور)"
                rules={[{ required: true }]}
              >
                <Input placeholder="+93700xxxxxx" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                name="address"
                label="آدرس کامل"
                rules={[{ required: true }]}
              >
                <Input.TextArea placeholder="آدرس پستی" rows={1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24}>
              <Form.Item
                name="whatsapp"
                label="شماره واتساپ (برای QR و ارسال فوری)"
                rules={[{ required: true }]}
              >
                <Input placeholder="+93700xxxxxx" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                name="backup_email"
                label="در این ایمیل ادرس بکب شما به شکل اتومات ارسال میشود "
                rules={[{ required: true,type:"email" ,message:"بکب که وارد کردین اشتباه است لطفا دوباره کوشش کنید!"}]}
              >
                <Input type="Email" placeholder="xxx@gmail.com" />
              </Form.Item>
            </Col>
          </Row>

          <Button
            style={{ width: "100%" }}
            className="bg-amber-400 w-full"
            type="primary"
            htmlType="submit"
            loading={savingCompany}
          >
            ذخیره مشخصات
          </Button>
        </Form>

        <div className="mt-4 flex items-center gap-4  flex-col">
          <div className="flex-col flex items-center justify-center gap-4">
            <div className="text-sm text-slate-600 mb-1 ">
              تست کنید ایا واتساب تان را باز میکند؟
            </div>
            <div>
              {company.whatsapp ? (
                <a
                  href={`https://wa.me/${company.whatsapp.replace(/[^0-9+]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={whatsappQrSrc(company.whatsapp)}
                    alt="whatsapp-qr"
                    className="w-[150px] h-[150px] "
                  />
                </a>
              ) : (
                <div className="text-xs text-slate-400">
                  شماره واتساپ را ذخیره کنید تا QR ساخته شود
                </div>
              )}
            </div>
          </div>
          <div className="text-sm text-slate-500">
            این شماره در فاکتورها نمایش داده می‌شود و QR برای مشتریان قابل اسکن
            است.
          </div>
        </div>
      </div>

      <div className="mb-6 border border-gray-200 rounded p-4">
        <div className="flex items-center justify-between">
          <h3 className="mb-2 font-medium">اتصال به تلگرام (نمایشی)</h3>
          <Tag color={tgLinked ? "green" : "default"}>
            {tgLinked ? "متصل" : "غیرمتصل"}
          </Tag>
        </div>

        <div className="text-sm text-slate-600 mb-3">
          <div>راهنمای کوتاه:</div>
          <ol className="list-decimal pr-5 text-sm mt-1">
            <li>دکمه «تولید توکن» را بزنید.</li>
            <li>توکن را کپی کنید و در ربات یا سامانه تلگرام وارد نمایید.</li>
            <li>پس از تایید در تلگرام، «تایید اتصال» را بزنید.</li>
          </ol>
        </div>

        <Space wrap align="center" size="middle" className="mb-3">
          <Button onClick={generateTgToken} icon={<LinkOutlined />}>
            تولید توکن
          </Button>
          <Tooltip title={!tgToken ? "ابتدا توکن تولید کنید" : "کپی توکن"}>
            <Button
              icon={<CopyOutlined />}
              onClick={copyToken}
              disabled={!tgToken}
            >
              کپی توکن
            </Button>
          </Tooltip>
          <Button
            type={!tgLinked ? "primary" : "default"}
            onClick={confirmTgLinked}
            disabled={!tgToken || tgLinked}
          >
            {tgLinked ? "متصل" : "تایید اتصال"}
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={relinkTg}
            disabled={!tgToken}
          >
            تولید مجدد
          </Button>
          <Popconfirm
            title="آیا مطمئنید می‌خواهید اتصال تلگرام را قطع کنید؟"
            onConfirm={unlinkTg}
            okText="بله"
            cancelText="خیر"
            disabled={!tgLinked}
          >
            <Button danger icon={<DisconnectOutlined />} disabled={!tgLinked}>
              قطع اتصال
            </Button>
          </Popconfirm>
        </Space>

        <div className="mt-3">
          <div className="text-xs text-slate-700 flex items-center gap-2">
            <div>توکن:</div>
            {tgCreatedAt ? (
              <div className="text-xs text-slate-400">
                ساخته‌شده: {new Date(tgCreatedAt).toLocaleString()}
              </div>
            ) : null}
          </div>
          <div className="mt-1 font-mono text-sm p-2 border rounded bg-gray-50 break-all">
            {tgToken || "—"}
          </div>
        </div>
      </div>

      <div className="border border-gray-200 rounded p-4">
        <h3 className="mb-3 font-medium">پروفایل شما</h3>
        <Form
          layout="vertical"
          initialValues={user}
          onFinish={saveUser}
          preserve={false}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item name="name" label="نام" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="ایمیل"
                rules={[{ type: "email", required: true }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
            <Button type="primary" style={{width:"100%"}} htmlType="submit" loading={savingUser}>
              ذخیره پروفایل
            </Button>
      
        </Form>
      </div>
    </div>
  );
}
