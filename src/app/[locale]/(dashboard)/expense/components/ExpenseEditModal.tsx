// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useState } from "react";
import {
  Modal,
  Steps,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  Tooltip,
  message,
  Row,
  Col,
  Table,
  Divider,
  Space,
  Typography,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Step } = Steps;
const { Option } = Select;
const { Title, Text } = Typography;

const DEFAULT_EXCHANGE_RATES = { USD: 86.5, EUR: 95.0 };

export default function ExpenseEditModal({
  open,
  onClose,
  onSave,
  initialValues = null,
  groups = [],
  cashboxes = [],
  saving = false,
}) {
  const [current, setCurrent] = useState(0);
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
      if (initialValues) {
        form.setFieldsValue({
          ...initialValues,
          date: initialValues.date ? dayjs(initialValues.date) : null,
        });
      } else {
        form.setFieldsValue({
          currency: "AFN",
          exchangeRate: 1,
          date: dayjs(),
        });
      }
      setCurrent(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialValues]);

  const formatNumber = (n) => {
    if (n === undefined || n === null || n === "") return "—";
    try {
      return new Intl.NumberFormat("en-US").format(Number(n));
    } catch (e) {
      return String(n);
    }
  };

  const currencySymbol = (cur) =>
    cur === "AFN" ? "؋" : cur === "USD" ? "$" : cur;

  const next = async () => {
    try {
      if (!form.getFieldValue("voucherNo"))
        form.setFieldsValue({
          voucherNo: `EXP-${Date.now().toString().slice(-6)}`,
        });
      if (!form.getFieldValue("date")) form.setFieldsValue({ date: dayjs() });
      await form.validateFields();
      setCurrent(1);
    } catch (err) {
      message.error("لطفاً فیلدهای لازم را پر کنید");
    }
  };

  const prev = () => setCurrent(0);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        id: initialValues && initialValues.id ? initialValues.id : Date.now(),
        voucherNo: values.voucherNo || null,
        group: values.group,
        amount: Number(values.amount),
        currency: values.currency,
        exchangeRate: values.exchangeRate || 1,
        cashbox: values.cashbox,
        description: values.description,
        date: values.date ? values.date.toISOString() : null,
      };
      onSave(payload);
    } catch (err) {
      message.error("فرم نامعتبر است");
    }
  };

  // Render the review table showing previous (existing) and new (edited) values
  // Highlights changes: previous value is struck-through, new value is emphasized.
  const renderReviewTable = () => {
    const vals = form.getFieldsValue();
    const prev = initialValues || {};

    // Helper to format values for display based on field type
    const formatDisplay = (obj, field) => {
      if (!obj) return "—";
      const v = obj[field];
      if (v === undefined || v === null || v === "") return "—";
      if (field === "amount")
        return `${currencySymbol(obj.currency || vals.currency)} ${formatNumber(v)}`;
      if (field === "exchangeRate") return formatNumber(v);
      if (field === "date") return v ? dayjs(v).format("YYYY-MM-DD") : "—";
      return String(v);
    };

    const rows = [
      {
        key: "voucherNo",
        title: "شماره سند",
        prev: formatDisplay(prev, "voucherNo"),
        next: formatDisplay(vals, "voucherNo"),
      },
      {
        key: "group",
        title: "گروپ",
        prev: formatDisplay(prev, "group"),
        next: formatDisplay(vals, "group"),
      },
      {
        key: "amount",
        title: "مقدار",
        prev: formatDisplay(prev, "amount"),
        next: formatDisplay(vals, "amount"),
      },
      {
        key: "currency",
        title: "واحد پول",
        prev: formatDisplay(prev, "currency"),
        next: formatDisplay(vals, "currency"),
      },
      {
        key: "exchangeRate",
        title: "نرخ تبدیل",
        prev: formatDisplay(prev, "exchangeRate"),
        next: formatDisplay(vals, "exchangeRate"),
      },
      {
        key: "cashbox",
        title: "داخل",
        prev: formatDisplay(prev, "cashbox"),
        next: formatDisplay(vals, "cashbox"),
      },
      {
        key: "date",
        title: "تاریخ",
        prev: formatDisplay(prev, "date"),
        next: formatDisplay(vals, "date"),
      },
      {
        key: "description",
        title: "توضیحات",
        prev: formatDisplay(prev, "description"),
        next: formatDisplay(vals, "description"),
      },
    ];

    const columns = [
      {
        title: "عنوان",
        dataIndex: "title",
        key: "title",
        width: "36%",
        render: (t) => <Text strong>{t}</Text>,
      },
      {
        title: "قبلی",
        dataIndex: "prev",
        key: "prev",
        width: "32%",
        render: (p, record) => {
          const changed = p !== record.next;
          return changed ? (
            <Text delete type="secondary">
              {p}
            </Text>
          ) : (
            <Text>{p}</Text>
          );
        },
      },
      {
        title: "جدید",
        dataIndex: "next",
        key: "next",
        width: "32%",
        render: (n, record) => {
          const changed = record.prev !== n;
          return changed ? (
            <Text strong style={{ color: "#389e0d" }}>
              {n}
            </Text>
          ) : (
            <Text>{n}</Text>
          );
        },
      },
    ];

    return (
      <Table
        dataSource={rows}
        columns={columns}
        pagination={false}
        size="small"
        rowKey="key"
        bordered
      />
    );
  };

  return (
    <Modal
      open={open}
      title={initialValues ? "ویرایش مصرف" : "افزودن مصرف"}
      onCancel={onClose}
      width={800}
      footer={null}
    >
      <Steps current={current} size="small" style={{ marginBottom: 16 }}>
        <Step title="اصلاح" />
        <Step title="مرور" />
      </Steps>

      <div style={{ marginBottom: 12 }}>
        <Title level={4} style={{ margin: 0 }}>
          {initialValues ? "ویرایش مصرف" : "ایجاد مصرف"}
        </Title>
        <Text type="secondary">
          فیلدهای کلیدی را وارد کنید — مابقی موارد به صورت هوشمند پیشنهاد
          می‌شود.
        </Text>
      </div>

      {current === 0 && (
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} sm={24} md={12}>
              <Form.Item
                label={
                  <span>
                    شماره سند&nbsp;
                    <Tooltip title="اختیاری: اگر خالی باشد شماره سند تولید می‌شود">
                      <InfoCircleOutlined />
                    </Tooltip>
                  </span>
                }
                name="voucherNo"
              >
                <Input placeholder="EXP-... (اختیاری)" />
              </Form.Item>

              <Form.Item
                label={
                  <span>
                    گروپ&nbsp;
                    <Tooltip title="این پول مربوط به کدام بخش است">
                      <InfoCircleOutlined />
                    </Tooltip>
                  </span>
                }
                name="group"
                rules={[{ required: true, message: "گروپ ضروری است" }]}
              >
                <Select showSearch placeholder="جستجو یا انتخاب گروه">
                  {groups.map((g) => (
                    <Option key={g} value={g}>
                      {g}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                label="مقدار"
                name="amount"
                rules={[{ required: true, message: "مقدار ضروری است" }]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  formatter={(v) =>
                    v ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
                  }
                  parser={(v) => (v ? String(v).replace(/,/g, "") : "")}
                />
              </Form.Item>

              <Form.Item
                label="واحد پول"
                name="currency"
                rules={[{ required: true }]}
              >
                <Select
                  onChange={(val) => {
                    if (val !== "AFN" && !form.getFieldValue("exchangeRate"))
                      form.setFieldsValue({
                        exchangeRate: DEFAULT_EXCHANGE_RATES[val] || 1,
                      });
                  }}
                >
                  <Option value="AFN">AFN</Option>
                  <Option value="USD">USD</Option>
                  <Option value="EUR">EUR</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={24} md={12}>
              <Form.Item dependencies={["currency"]} noStyle>
                {() => {
                  const currency = form.getFieldValue("currency");
                  return currency && currency !== "AFN" ? (
                    <Form.Item
                      label="نرخ تبدیل"
                      name="exchangeRate"
                      rules={[
                        { required: true, message: "نرخ تبدیل ضروری است" },
                      ]}
                    >
                      <Input.Group compact>
                        <InputNumber
                          style={{ width: "calc(100% - 86px)" }}
                          min={0}
                          step={0.01}
                          precision={4}
                        />
                        <Button
                          style={{ width: 86 }}
                          onClick={() => {
                            const curr = form.getFieldValue("currency");
                            form.setFieldsValue({
                              exchangeRate: DEFAULT_EXCHANGE_RATES[curr] || 1,
                            });
                            message.success("نرخ خودکار اعمال شد");
                          }}
                        >
                          خودکار
                        </Button>
                      </Input.Group>
                    </Form.Item>
                  ) : null;
                }}
              </Form.Item>

              <Form.Item
                label="داخل"
                name="cashbox"
                rules={[{ required: true, message: "داخل ضروری است" }]}
              >
                <Select showSearch>
                  {cashboxes.map((c) => (
                    <Option key={c} value={c}>
                      {c}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item label="تاریخ" name="date">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>

              <Form.Item label="توضیحات" name="description">
                <Input.TextArea rows={1} />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 12,
            }}
          >
            <div>
              <Button onClick={onClose}>لغو</Button>
            </div>
            <div>
              <Button
                style={{ marginRight: 8 }}
                onClick={() => {
                  form.resetFields();
                  form.setFieldsValue({
                    currency: "AFN",
                    exchangeRate: 1,
                    date: dayjs(),
                  });
                }}
              >
                ریست
              </Button>
              <Button type="primary" onClick={next}>
                مرحله بعد (مرور)
              </Button>
            </div>
          </div>
        </Form>
      )}

      {current === 1 && (
        <div>
          {renderReviewTable()}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 12,
              marginTop: 12,
            }}
          >
            <Button onClick={prev}>بازگشت</Button>
            <Button type="primary" loading={saving} onClick={handleSave}>
              تایید و ذخیره
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
