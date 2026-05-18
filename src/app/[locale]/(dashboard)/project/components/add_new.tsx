// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Row,
  Col,
  Tooltip,
  InputNumber,
  message,
  Segmented,
  Switch,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import projectService from "../services/projectService";
import {
  provinces,
  district as districts,
} from '@/lib/constants/provinces&district';

const { Option } = Select;

// Add_new modal component — Project / Supervision
// - Shows fields for both modes, plus a shared section for commission & partner
// - Commission & partner block is shown for both modes in a balanced two-column layout
const Add_new = ({ open = false, onClose = () => {}, onCreate = () => {} }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("project");
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedPartyProvince, setSelectedPartyProvince] = useState(null);
  const [shareholderFlag, setshareholderFlag] = useState(false); // note - this flag use for check this project/check up  has shareholder or not
  const [agentFlag, setagentFlag] = useState(false); // note - this flag use for check the project/ check up has agent amount or not

  const filterOption = (input, option) => {
    const label = option?.label || option?.children || "";
    return String(label).toLowerCase().includes(String(input).toLowerCase());
  };

  const pop = (text) => (
    <Tooltip title={text}>
      <InfoCircleOutlined style={{ marginLeft: 6 }} />
    </Tooltip>
  );

  const handleFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name || null,
        projectType: values.projectType || null,
        description: values.description || "",
        mode,
        startDate: values.startDate ? values.startDate.toISOString() : null,
        endDate: values.endDate ? values.endDate.toISOString() : null,
        budget: values.budget ? Number(values.budget) : null,
        province: values.province || null,
        district: values.district || null,
        address: values.address || null,
        prepayment: values.prepayment ? Number(values.prepayment) : null,
        party: {
          name: values.partyName || null,
          family: values.partyFamily || null,
          phone: values.partyPhone || null,
          address: values.partyAddress || null,
          province: values.partyProvince || null,
          district: values.partyDistrict || null,
        },
        contract: {
          title: values.contractTitle || null,
          amount: values.contractAmount ? Number(values.contractAmount) : null,
          terms: values.contractTerms || "",
          commission: {
            agent:
              values.commissionAgent && values.commissionAgent !== "none"
                ? values.commissionAgent
                : null,
            type: values.commissionType || null,
            value:
              values.commissionValue !== undefined &&
              values.commissionValue !== null
                ? Number(values.commissionValue)
                : null,
          },
          partner:
            values.partner && values.partner !== "none"
              ? {
                  id: values.partner,
                  shareType: values.partnerShareType || null,
                  shareValue:
                    values.partnerShareValue !== undefined &&
                    values.partnerShareValue !== null
                      ? Number(values.partnerShareValue)
                      : null,
                }
              : null,
        },
      };

      const created = await projectService.createProject(payload, {
        mock: true,
      });
      message.success(
        mode === "project" ? "پروژه ایجاد شد" : "ثبت نظارت انجام شد",
      );
      form.resetFields();
      onCreate(created);
      onClose();
    } catch (err) {
      message.error(err?.message || "خطا در ثبت");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      open={open}
      title="ایجاد پروژه / نظارت"
      onCancel={handleCancel}
      footer={null}
      width={760}
    >
      <div className="my-4">
        <Segmented
          block
          size="medium"
          options={[
            { label: "پروژه", value: "project" },
            { label: "نظارت", value: "supervision" },
          ]}
          value={mode}
          onChange={(v) => setMode(v)}
        />
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          commissionType: "percent",
          partnerShareType: "percent",
        }}
      >
        <Row gutter={16}>
          {mode === "project" ? (
            <>
              <Col xs={24} md={12}>
                <Form.Item
                  name="projectType"
                  label={
                    <span>نوعیت پروژه {pop("نوع پروژه را انتخاب کنید")}</span>
                  }
                  initialValue="type1"
                >
                  <Select>
                    <Option value="type1">نوع ۱</Option>
                    <Option value="type2">نوع ۲</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="startDate"
                  label={<span>تاریخ شروع {pop("تاریخ آغاز پروژه")}</span>}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item
                  name="province"
                  label={<span>ولایت {pop("ولایت پروژه")}</span>}
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="ولایت را انتخاب کنید"
                    options={provinces}
                    filterOption={filterOption}
                    onChange={(val) => {
                      setSelectedProvince(val);
                      form.setFieldsValue({ district: null });
                    }}
                  />
                </Form.Item>

                <Form.Item
                  name="address"
                  label={<span>آدرس {pop("آدرس محل پروژه")}</span>}
                >
                  <Input placeholder="آدرس کامل" />
                </Form.Item>

                <Form.Item
                  name="prepayment"
                  label={
                    <span>
                      مقدار پیش پرداخت {pop("مبلغ پیش پرداخت قرارداد")}
                    </span>
                  }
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
                  name={"has_shareholder"}
                  label="has shareholder or not?"
                >
                  <Switch
                    defaultValue={shareholderFlag}
                    onChange={(v) => {
                      setshareholderFlag(v);
                    }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  name="name"
                  label={
                    <span>
                      نام پروژه {pop("نام پروژه برای شناسایی وارد کنید")}
                    </span>
                  }
                  rules={[{ required: true, message: "نام پروژه ضروری است" }]}
                >
                  <Input placeholder="مثلاً: توسعه وب‌سایت شرکت" />
                </Form.Item>

                <Form.Item
                  name="endDate"
                  label={<span>تاریخ پایان {pop("تاریخ پایان پروژه")}</span>}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item
                  name="district"
                  label={<span>ولسوالی {pop("ولسوالی پروژه")}</span>}
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="ولسوالی را انتخاب کنید"
                    options={
                      selectedProvince && districts[selectedProvince]
                        ? districts[selectedProvince]
                        : []
                    }
                    filterOption={filterOption}
                  />
                </Form.Item>

                <Form.Item
                  name="budget"
                  label={
                    <span>بودجه {pop("بودجه پروژه به واحد انتخابی")}</span>
                  }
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
                  name="description"
                  label={
                    <span>توضیحات {pop("توضیحات کوتاه درباره پروژه")}</span>
                  }
                >
                  <Input.TextArea rows={1} />
                </Form.Item>
                <Form.Item name={"has_agent"} label="has agent or not?">
                  <Switch
                    defaultValue={agentFlag}
                    onChange={(v) => {
                      setagentFlag(v);
                    }}
                  />
                </Form.Item>
              </Col>
            </>
          ) : (
            <>
              <Col xs={24} md={12}>
                <Form.Item
                  name="partyName"
                  label={<span>نام طرف {pop("نام طرف قرارداد")}</span>}
                  rules={[{ required: true, message: "نام طرف ضروری است" }]}
                >
                  <Input placeholder="نام" />
                </Form.Item>

                <Form.Item
                  name="partyFamily"
                  label={<span>تخلص {pop("تخلص طرف")}</span>}
                >
                  <Input placeholder="تخلص" />
                </Form.Item>

                <Form.Item
                  name="partyProvince"
                  label={<span>ولایت {pop("ولایت طرف")}</span>}
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="ولایت را انتخاب کنید"
                    options={provinces}
                    filterOption={filterOption}
                    onChange={(val) => {
                      setSelectedPartyProvince(val);
                      form.setFieldsValue({ partyDistrict: null });
                    }}
                  />
                </Form.Item>

                <Form.Item
                  name="partyDistrict"
                  label={<span>ولسوالی {pop("ولسوالی طرف")}</span>}
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="ولسوالی را انتخاب کنید"
                    options={
                      selectedPartyProvince && districts[selectedPartyProvince]
                        ? districts[selectedPartyProvince]
                        : []
                    }
                    filterOption={filterOption}
                  />
                </Form.Item>

                <Form.Item
                  name="partyPhone"
                  label={<span>شماره تماس {pop("شماره تماس طرف")}</span>}
                >
                  <Input placeholder="07xxxxxxxx" />
                </Form.Item>

                <Form.Item
                  name="partyAddress"
                  label={<span>آدرس طرف {pop("آدرس طرف قرارداد")}</span>}
                >
                  <Input placeholder="آدرس کامل" />
                </Form.Item>
                <Form.Item name={"has_shareholder"} label="has shareholder or not?">
                  <Switch
                    defaultValue={shareholderFlag}
                    onChange={(v) => {
                      setshareholderFlag(v);
                    }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  name="contractTitle"
                  label={<span>عنوان قرارداد {pop("عنوان قرارداد")}</span>}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="contractAmount"
                  label={<span>مبلغ قرارداد {pop("کل مبلغ قرارداد")}</span>}
                  rules={[
                    { required: true, message: "مبلغ قرارداد ضروری است" },
                  ]}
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
                  name="startDate"
                  label={<span>زمان شروع {pop("زمان شروع قرارداد")}</span>}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item
                  name="endDate"
                  label={<span>زمان ختم {pop("زمان ختم قرارداد")}</span>}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item
                  name="prepayment"
                  label={
                    <span>
                      مقدار پیش پرداخت {pop("مبلغ پیش پرداخت قرارداد")}
                    </span>
                  }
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
                  name="contractTerms"
                  label={
                    <span>شرایط قرارداد {pop("شرایط و بندهای قرارداد")}</span>
                  }
                >
                  <Input.TextArea rows={1} />
                </Form.Item>

                <Form.Item name={"has_agent"} label="has agent or not?">
                  <Switch
                    defaultValue={agentFlag}
                    onChange={(v) => {
                      setagentFlag(v);
                    }}
                  />
                </Form.Item>
              </Col>
            </>
          )}
        </Row>

        {/* Shared Commission & Partner row (both modes) */}
        <Row gutter={16} style={{ marginTop: 16 }}>
          {agentFlag && (
            <Col xs={24} md={12}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid #f0f0f0",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  اطلاعات کمیشن
                </div>
                <Form.Item
                  name="commissionAgent"
                  label={
                    <span>
                      کمیشن‌کار{" "}
                      {pop("انتخاب کمیشن‌کار؛ گزینه 'بدون' برای نداشتن")}
                    </span>
                  }
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="انتخاب کمیشن‌کار"
                    filterOption={filterOption}
                  >
                    <Option value="none">بدون کمیشن‌کار</Option>
                    <Option value="agent1">احمد</Option>
                    <Option value="agent2">محمود</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="commissionType"
                  label={<span>نوع کمیشن {pop("درصدی یا مقدار ثابت")}</span>}
                >
                  <Select>
                    <Option value="percent">درصد</Option>
                    <Option value="fixed">مقدار ثابت</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label={
                    <span>
                      مقدار کمیشن {pop("مقدار کمیشن بر اساس نوع انتخاب می‌شود")}
                    </span>
                  }
                >
                  <Form.Item
                    noStyle
                    dependencies={["commissionAgent", "commissionType"]}
                  >
                    {({ getFieldValue }) => {
                      const type = getFieldValue("commissionType") || "percent";
                      return (
                        <Form.Item
                          name="commissionValue"
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                const agent = getFieldValue("commissionAgent");
                                if (
                                  agent &&
                                  agent !== "none" &&
                                  (value === undefined ||
                                    value === null ||
                                    value === "")
                                ) {
                                  return Promise.reject(
                                    new Error("مقدار کمیشن را وارد کنید"),
                                  );
                                }
                                return Promise.resolve();
                              },
                            }),
                          ]}
                        >
                          <InputNumber
                            style={{ width: "100%" }}
                            min={0}
                            step={type === "percent" ? 0.01 : 1}
                            formatter={(v) =>
                              type === "percent"
                                ? v === undefined || v === null || v === ""
                                  ? ""
                                  : `${v}%`
                                : v
                                  ? String(v).replace(
                                      /\B(?=(\d{3})+(?!\d))/g,
                                      ",",
                                    )
                                  : ""
                            }
                            parser={(v) =>
                              v ? String(v).replace(/%|,/g, "") : ""
                            }
                          />
                        </Form.Item>
                      );
                    }}
                  </Form.Item>
                </Form.Item>
              </div>
            </Col>
          )}

          <Col xs={24} md={12}>
            {shareholderFlag && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid #f0f0f0",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  شریک پروژه
                </div>
                <Form.Item
                  name="partner"
                  label={
                    <span>
                      شریک {pop("انتخاب شریک پروژه یا 'بدون' برای نداشتن")}
                    </span>
                  }
                >
                  <Select
                    showSearch
                    allowClear
                    placeholder="انتخاب شریک"
                    filterOption={filterOption}
                  >
                    <Option value="none">بدون شریک</Option>
                    <Option value="partner1">شرکت A</Option>
                    <Option value="partner2">مهدی</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="partnerShareType"
                  label={
                    <span>
                      نوع سهم {pop("درصدی یا مقدار ثابت برای سهم شریک")}
                    </span>
                  }
                >
                  <Select>
                    <Option value="percent">درصد</Option>
                    <Option value="fixed">مقدار ثابت</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label={
                    <span>
                      مقدار سهم{" "}
                      {pop("میزان سهم شریک؛ در صورت انتخاب شریک الزامی است")}
                    </span>
                  }
                >
                  <Form.Item
                    noStyle
                    dependencies={["partner", "partnerShareType"]}
                  >
                    {({ getFieldValue }) => {
                      const type =
                        getFieldValue("partnerShareType") || "percent";
                      return (
                        <Form.Item
                          name="partnerShareValue"
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                const partner = getFieldValue("partner");
                                if (
                                  partner &&
                                  partner !== "none" &&
                                  (value === undefined ||
                                    value === null ||
                                    value === "")
                                ) {
                                  return Promise.reject(
                                    new Error("مقدار سهم شریک را وارد کنید"),
                                  );
                                }
                                return Promise.resolve();
                              },
                            }),
                          ]}
                        >
                          <InputNumber
                            style={{ width: "100%" }}
                            min={0}
                            step={type === "percent" ? 0.01 : 1}
                            formatter={(v) =>
                              type === "percent"
                                ? v === undefined || v === null || v === ""
                                  ? ""
                                  : `${v}%`
                                : v
                                  ? String(v).replace(
                                      /\B(?=(\d{3})+(?!\d))/g,
                                      ",",
                                    )
                                  : ""
                            }
                            parser={(v) =>
                              v ? String(v).replace(/%|,/g, "") : ""
                            }
                          />
                        </Form.Item>
                      );
                    }}
                  </Form.Item>
                </Form.Item>
              </div>
            )}
          </Col>
        </Row>

        <div className="flex justify-end gap-2 mt-4">
          <Button onClick={handleCancel}>لغو</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            ایجاد
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default Add_new;
