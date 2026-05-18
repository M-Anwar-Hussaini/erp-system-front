// @ts-nocheck
"use client";
// @ts-nocheck

// ================================ imports ============================
import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Button,
  Popover,
  message,
  Spin,
  Select,
  Steps,
  Table,
  Card,
  Alert,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import { updateProfile } from "../../../services/profileService";
import {
  provinces,
  district as districtsData,
} from "@/lib/constants/provinces&district";
// ========================== end of imports ==========================

// ============================ Edit Modal ============================
// Purpose: Edit shareholder profile fields (name, last name, phone, province, district)
// UI: Ant Design Form, popovers, validation, loading/error states, clean ERP style
// ACCA: Accurate shareholder info is critical for compliance and reporting

const fieldInfo = {
  name: "نام سهامدار را وارد کنید",
  last_name: "تخلص سهامدار را وارد کنید",
  phone: "شماره تماس معتبر وارد کنید",
  province: "ولایت محل سکونت را وارد کنید",
  district: "ولسوالی محل سکونت را وارد کنید",
};

const popoverText = {
  name: "نام اصلی سهامدار",
  last_name: "تخلص رسمی سهامدار",
  phone: "برای تماس و اطلاع‌رسانی",
  province: "این پول مربوط به کدام بخش است",
  district: "ولسوالی محل زندگی",
};

const Edit = ({ open, onClose, profile, onSuccess }) => {
  // Helper: Get value by label (must be before useState)
  function getValue(infoArr, label) {
    if (!Array.isArray(infoArr)) return "";

    const found = infoArr.find((i) => i.label === label);

    return found ? found.value : "";
  }

  // State for loading, error, and dynamic district options
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState(
    () => getValue(profile, "province") || "",
  );
  const [districtOptions, setDistrictOptions] = useState(() => {
    const provKey =
      provinces.find((p) => p.label === getValue(profile, "province"))?.value ||
      "";
    return provKey && districtsData[provKey] ? districtsData[provKey] : [];
  });

  // Step wizard
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [{ title: "اطلاعات" }, { title: "بازبینی" }];

  // Form values for review
  const [formValues, setFormValues] = useState({});

  const reviewData = [
    {
      key: "name",
      title: "نام",
      value: formValues.name || getValue(profile, "name"),
    },
    {
      key: "last_name",
      title: "تخلص",
      value: formValues.last_name || getValue(profile, "last_name"),
    },
    {
      key: "phone",
      title: "شماره تماس",
      value: formValues.phone || getValue(profile, "phone"),
    },
    {
      key: "province",
      title: "ولایت",
      value: formValues.province || getValue(profile, "province"),
    },
    {
      key: "district",
      title: "ولسوالی",
      value: formValues.district || getValue(profile, "district"),
    },
  ];

  // Initial values for form
  const initialValues = {
    name: getValue(profile, "name"),
    last_name: getValue(profile, "last_name"),
    phone: getValue(profile, "phone"),
    province: getValue(profile, "province"),
    district: getValue(profile, "district"),
  };

  // Handle form submit: validate and go to review step
  const handleNextStep = async (values) => {
    setFormValues(values);
    setCurrentStep(1);
  };

  // Handle final submit: send updated fields to backend and update parent
  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get shareholder ID from profile
      const id = getValue(profile, "id");
      // Call backend to update profile (PUT /api/shareholders/:id)
      const updated = await updateProfile(id, formValues);
      // Prepare updated profile array for parent (ACCA: ensures UI stays in sync)
      const updatedProfile = profile.map((item) =>
        formValues[item.label] !== undefined
          ? { ...item, value: formValues[item.label] }
          : item,
      );
      // Notify parent of success
      if (onSuccess) onSuccess(updatedProfile);
      message.success("اطلاعات سهامدار با موفقیت ویرایش شد");
      setCurrentStep(0);
      setFormValues({});
    } catch (err) {
      setError("خطا در ویرایش اطلاعات سهامدار");
      message.error("خطا در ویرایش اطلاعات سهامدار");
    } finally {
      setLoading(false);
    }
  };

  // Handle print
  const handleprint = () => {
    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <title>گزارش ویرایش اطلاعات سهامدار</title>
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
          <h1>گزارش ویرایش اطلاعات سهامدار</h1>
          <p>تاریخ گزارش: ${new Date().toLocaleDateString("fa-IR")}</p>
          <p>کد سهام‌دار: ${getValue(profile, "id")}</p>
        </div>

        <div class="info-section">
          <h2>اطلاعات ویرایش شده</h2>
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
          <p style="background: #f0f8ff; padding: 15px; border-radius: 4px; border-left: 4px solid #1890ff;">
            اطلاعات دقیق سهام‌دار برای انطباق و گزارش‌گیری ضروری است.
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

  // UI: Ant Design Form, popovers, loading/error states
  return (
    <Modal
      title={<span className="font-bold">ویرایش اطلاعات سهامدار</span>}
      open={open}
      onCancel={() => {
        setCurrentStep(0);
        setFormValues({});
        onClose();
      }}
      footer={null}
      centered
      destroyOnClose
    >
      <Spin spinning={loading}>
        <Steps
          current={currentStep}
          items={steps}
          size="small"
          className="mb-6"
        />

        {currentStep === 0 ? (
          <Form
            layout="vertical"
            initialValues={initialValues}
            onFinish={handleNextStep}
            className="space-y-2"
          >
            {/* Name */}
            <Form.Item
              label={
                <span>
                  نام
                  <Popover content={popoverText.name}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="name"
              rules={[{ required: true, message: fieldInfo.name }]}
            >
              <Input placeholder="نام" />
            </Form.Item>

            {/* Last Name */}
            <Form.Item
              label={
                <span>
                  تخلص
                  <Popover content={popoverText.last_name}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="last_name"
              rules={[{ required: true, message: fieldInfo.last_name }]}
            >
              <Input placeholder="تخلص" />
            </Form.Item>

            {/* Phone */}
            <Form.Item
              label={
                <span>
                  شماره تماس
                  <Popover content={popoverText.phone}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="phone"
              rules={[
                { required: true, message: fieldInfo.phone },
                { pattern: /^0\d{9,10}$/, message: "شماره تماس معتبر نیست" },
              ]}
            >
              <Input placeholder="مثال: 0701234567" />
            </Form.Item>

            {/* Province - Select with search */}
            <Form.Item
              label={
                <span>
                  ولایت
                  <Popover content={popoverText.province}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="province"
              rules={[{ required: true, message: fieldInfo.province }]}
            >
              <Select
                showSearch
                placeholder="ولایت را انتخاب کنید"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                onChange={(value, option) => {
                  setSelectedProvince(option.label);
                  // Find province key by label
                  const provKey = provinces.find(
                    (p) => p.label === option.label,
                  )?.value;
                  setDistrictOptions(
                    provKey && districtsData[provKey]
                      ? districtsData[provKey]
                      : [],
                  );
                }}
                value={selectedProvince || undefined}
                onSelect={(label) => setSelectedProvince(label)}
              >
                {provinces.map((prov) => (
                  <Select.Option
                    key={prov.value}
                    value={prov.label}
                    label={prov.label}
                  >
                    {prov.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            {/* District - Select with search, options depend on province */}
            <Form.Item
              label={
                <span>
                  ولسوالی
                  <Popover content={popoverText.district}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="district"
              rules={[{ required: true, message: fieldInfo.district }]}
            >
              <Select
                showSearch
                placeholder="ولسوالی را انتخاب کنید"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                disabled={!selectedProvince}
              >
                {districtOptions.map((dist) => (
                  <Select.Option key={dist.value} value={dist.label}>
                    {dist.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            {/* Error state */}
            {error && <div className="text-xs text-red-500 mb-2">{error}</div>}

            {/* Submit button */}
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                مرحله بعد
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <div className="space-y-4 flex flex-col gap-4 mt-5">
            <Card title="بازبینی اطلاعات" size="small" type="inner">
              <Table
                columns={[
                  {
                    title: "فیلد",
                    dataIndex: "title",
                    key: "title",
                    render: (text) => <strong>{text}</strong>,
                    width: "40%",
                  },
                  {
                    title: "مقدار",
                    dataIndex: "value",
                    key: "value",
                    width: "60%",
                  },
                ]}
                dataSource={reviewData}
                pagination={false}
                showHeader={false}
                size="middle"
                rowKey="key"
                bordered
              />
            </Card>

            <Alert
              message="نکات مهم"
              description="اطلاعات وارد شده را بررسی کنید. پس از تایید، تغییرات ذخیره خواهند شد."
              type="info"
              showIcon
            />

            {/* Error state */}
            {error && <div className="text-xs text-red-500 mb-2">{error}</div>}

            <div className="flex justify-between gap-3">
              <Button onClick={() => setCurrentStep(0)}>
                بازگشت به ویرایش
              </Button>
              <div className="flex gap-4">
                <Button type="primary" onClick={handleFinish} loading={loading}>
                  تایید و ذخیره
                </Button>
                <Button type="dashed" onClick={handleprint}>
                  چاپ و ذخیره
                </Button>
              </div>
            </div>
          </div>
        )}
      </Spin>
    </Modal>
  );
};

export default Edit;
