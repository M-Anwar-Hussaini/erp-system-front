// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  Row,
  Col,
  Popover,
  Tour,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

export default function AccountModal({
  modalOpen,
  setModalOpen = () => {},
  addAccount = () => {},
  data = [],
  form,
}) {
  const [internalForm] = Form.useForm();
  const activeForm = form || internalForm;

  const parent = Form.useWatch("parent", activeForm);
  const isPostable = Form.useWatch("is_postable", activeForm);
  const [tourOpen, setTourOpen] = useState(false);

  const nameRef = useRef(null);
  const parentRef = useRef(null);
  const codeRef = useRef(null);
  const postableRef = useRef(null);
  const currencyRef = useRef(null);
  const balanceRef = useRef(null);

  /* ------------------- اتوماتیک کردن کد حساب ------------------- */
  useEffect(() => {
    let nextCode = "1000";
    if (parent) {
      const findParent = (items) => {
        for (let item of items) {
          if (item.key === parent) return item;
          if (item.children) {
            const found = findParent(item.children);
            if (found) return found;
          }
        }
        return null;
      };
      const parentAccount = findParent(data);
      if (parentAccount) {
        const children = parentAccount.children || [];
        nextCode =
          parentAccount.code + String(children.length + 1).padStart(2, "0");
        activeForm.setFieldsValue({
          account_type: parentAccount.account_type,
          nature: parentAccount.nature,
        });
      }
    }
    activeForm.setFieldsValue({ code: nextCode });
  }, [parent, data, activeForm]);

  /* ------------------- اگر حساب گروه باشد ------------------- */
  useEffect(() => {
    if (!isPostable) {
      activeForm.setFieldsValue({
        opening_balance: undefined,
        currency: undefined,
      });
    }
  }, [isPostable, activeForm]);

  /* ------------------- گزینه‌ها ------------------- */
  const currencies = [
    { value: "AFN", label: "AFN" },
    { value: "USD", label: "USD" },
  ];

  /* ------------------- ساخت درخت والد ------------------- */
  const renderParentOptions = (items = [], depth = 0) =>
    items.flatMap((item) => {
      const prefix = "—".repeat(depth);
      const label = `${prefix} ${item.code} - ${item.name}`;
      const option = (
        <Option key={item.key} value={item.key} label={label}>
          {label}
        </Option>
      );
      if (item.children?.length) {
        return [option, ...renderParentOptions(item.children, depth + 1)];
      }
      return [option];
    });

  /* ------------------- مراحل Tour ------------------- */
  const tourSteps = [
    {
      title: "نام حساب",
      description:
        "یک اسم ساده وارد کن، مثل 'بانک کابل'. این اسم برای پیدا کردن حساب استفاده می‌شود.",
      target: () => nameRef.current,
    },
    {
      title: "حساب والد",
      description:
        "اگر این حساب زیرمجموعه یک حساب دیگر است، آن حساب را انتخاب کن. در غیر این صورت خالی بگذار.",
      target: () => parentRef.current,
    },
    {
      title: "کد حساب",
      description: "این کد خودکار ساخته می‌شود و نیازی به تغییر ندارد.",
      target: () => codeRef.current,
    },
    {
      title: "قابل ثبت سند",
      description:
        "اگر روشن باشد، می‌توان روی این حساب تراکنش ثبت کرد. اگر خاموش باشد، فقط یک گروه یا دسته‌بندی است.",
      target: () => postableRef.current,
    },
    {
      title: "ارز",
      description: "فقط برای حساب واقعی انتخاب شود، مثلا AFN یا USD.",
      target: () => currencyRef.current,
    },
    {
      title: "مانده اولیه",
      description:
        "این مبلغ را فقط برای حساب واقعی که می‌توان روی آن سند ثبت کرد، وارد کن.",
      target: () => balanceRef.current,
    },
  ];

  return (
    <>
      <Modal
        title={
          <span>
            ساخت حساب یا گروه جدید&nbsp;
            <InfoCircleOutlined
              style={{ cursor: "pointer" }}
              onClick={() => setTourOpen(true)}
            />
          </span>
        }
        open={modalOpen}
        onOk={addAccount}
        onCancel={() => setModalOpen(false)}
        okText="ثبت"
        width={750}
      >
        <Form
          layout="vertical"
          form={activeForm}
          initialValues={{
            currency: "AFN",
            is_postable: true,
          }}
        >
          <Row gutter={16}>
            {/* نام */}
            <Col span={12} ref={nameRef}>
              <Form.Item
                name="name"
                label={
                  <span>
                    نام حساب یا گروه&nbsp;
                    <Popover content="یک اسم ساده وارد کن، مثل 'بانک کابل'.">
                      <a>?</a>
                    </Popover>
                  </span>
                }
                rules={[{ required: true }]}
              >
                <Input placeholder="مثال: بانک کابل" />
              </Form.Item>
            </Col>

            {/* والد */}
            <Col span={12} ref={parentRef}>
              <Form.Item
                name="parent"
                label={
                  <span>
                    حساب والد&nbsp;
                    <Popover content="اگر زیرمجموعه است، حساب والد را انتخاب کن.">
                      <a>?</a>
                    </Popover>
                  </span>
                }
              >
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="اگر زیرمجموعه است انتخاب کنید"
                >
                  {renderParentOptions(data)}
                </Select>
              </Form.Item>
            </Col>

            {/* کد */}
            <Col span={12} ref={codeRef}>
              <Form.Item
                name="code"
                label={
                  <span>
                    کد حساب&nbsp;
                    <Popover content="این کد خودکار ساخته می‌شود. نیازی به تغییر نیست.">
                      <a>?</a>
                    </Popover>
                  </span>
                }
                rules={[{ required: true }]}
              >
                <Input disabled />
              </Form.Item>
            </Col>

            {/* قابل ثبت سند */}
            <Col span={12} ref={postableRef}>
              <Form.Item
                name="is_postable"
                label={
                  <span>
                    آیا حساب واقعی است؟&nbsp;
                    <Popover content="روشن = حساب واقعی، خاموش = گروه یا دسته‌بندی">
                      <a>
                        <InfoCircleOutlined />
                      </a>
                    </Popover>
                  </span>
                }
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>

            {/* فقط اگر حساب واقعی باشد */}
            {isPostable && (
              <>
                <Col span={12} ref={currencyRef}>
                  <Form.Item name="currency" label="ارز">
                    <Select>
                      {currencies.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>

                <Col span={12} ref={balanceRef}>
                  <Form.Item
                    name="opening_balance"
                    label={
                      <span>
                        مانده اولیه&nbsp;
                        <Popover content="فقط برای حساب واقعی وارد شود.">
                          <a>?</a>
                        </Popover>
                      </span>
                    }
                  >
                    <InputNumber style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </>
            )}
          </Row>
        </Form>
      </Modal>

      {/* Tour */}
      <Tour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={tourSteps}
      />
    </>
  );
}
