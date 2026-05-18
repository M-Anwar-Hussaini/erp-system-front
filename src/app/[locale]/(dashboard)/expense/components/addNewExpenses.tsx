// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Card,
  message,
  Divider,
  Space,
  Select,
  Modal,
  Row,
  Col,
  Popover,
  DatePicker,
  Alert,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import * as expenseService from "../services/expenseService";

import dayjs from "dayjs";
import TextArea from "antd/es/input/TextArea";

/**
 * AddNewExpense
 * Simplified professional expense entry form with live cashbox balances.
 * - Displays three summary cards: current cashbox balance, entered amount, remaining balance.
 * - Prevents submitting if remaining balance would be negative.
 */
export default function AddNewExpense() {
  const [form] = Form.useForm();

  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const [cashboxes, setCashboxes] = useState([]);
  const [loadingCashboxes, setLoadingCashboxes] = useState(false);
  const [selectedCashboxId, setSelectedCashboxId] = useState(
    form.getFieldValue("cashbox") || "1001",
  );
  const [selectedCashboxBalance, setSelectedCashboxBalance] = useState(null);

  const [amountEntered, setAmountEntered] = useState(0);

  // selected date (JS Date) for the expense; default to today
  const [selectedDate, setSelectedDate] = useState(new Date());

















  const [newGroupName, setNewGroupName] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadGroups();
    loadCashboxes();
  }, []);

  const loadGroups = async (search = "") => {
    setLoadingGroups(true);
    try {
      const res = await expenseService.getGroups(search);
      const normalized = (res || []).map((g, idx) => ({
        id: g.id ?? `g_${idx}`,
        name: g.name ?? g,
        usageCount: g.usageCount ?? 0,
        active: typeof g.active === "boolean" ? g.active : true,
      }));
      setGroups(normalized);
    } catch (err) {
      message.error("خطا در خواندن گروه‌ها");
      setGroups([]);
    } finally {
      setLoadingGroups(false);
    }
  };

  const loadCashboxes = async (search = "") => {
    setLoadingCashboxes(true);
    try {
      const res = await expenseService.getCashboxes(search);
      const normalized = (res || []).map((c, idx) => ({
        id: c.id ?? `cb_${idx}`,
        label: c.label ?? c.name ?? c,
        balance: Number(c.balance ?? 0),
      }));
      setCashboxes(normalized);

      const current = form.getFieldValue("cashbox");
      if (!current && normalized[0]) {
        form.setFieldsValue({ cashbox: normalized[0].id });
        setSelectedCashboxId(normalized[0].id);
        setSelectedCashboxBalance(normalized[0].balance);
      } else {
        setSelectedCashboxId(
          current || (normalized[0] && normalized[0].id) || "1001",
        );
        const sel =
          normalized.find((cb) => cb.id === (current || "1001")) ||
          normalized[0];
        setSelectedCashboxBalance(sel ? sel.balance : null);
      }
    } catch (err) {
      message.error("خطا در خواندن صندوق‌ها");
    } finally {
      setLoadingCashboxes(false);
    }
  };

  useEffect(() => {
    const box = cashboxes.find((cb) => cb.id === selectedCashboxId);
    setSelectedCashboxBalance(box ? box.balance : null);
  }, [selectedCashboxId, cashboxes]);

  const handleAddGroup = async () => {
    if (!newGroupName.trim()) {
      message.warning("نام گروپ را وارد کنید");
      return;
    }
    try {
      const created = await expenseService.createGroup({
        name: newGroupName.trim(),
      });
      setGroups((prev) => [created, ...prev]);
      setNewGroupName("");
      message.success("گروپ جدید اضافه شد");
    } catch (err) {
      message.error("خطا در اضافه کردن گروپ");
    }
  };

  const openEditModal = (group) => {
    setEditingGroup(group);
    setEditModalOpen(true);
  };

  const saveEditGroup = async () => {
    if (!editingGroup || !editingGroup.name) {
      message.warning("نام گروپ را وارد کنید");
      return;
    }
    try {
      const updated = await expenseService.updateGroup(editingGroup.id, {
        name: editingGroup.name,
        active: editingGroup.active,
      });
      setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      setEditModalOpen(false);
      message.success("تغییرات گروپ ذخیره شد");
    } catch (err) {
      message.error("خطا در ذخیره تغییرات");
    }
  };

  const onValuesChange = (changed, all) => {
    if (Object.prototype.hasOwnProperty.call(changed, "amount")) {
      setAmountEntered(Number(changed.amount) || 0);
    }
    if (Object.prototype.hasOwnProperty.call(changed, "cashbox")) {
      setSelectedCashboxId(changed.cashbox);
    }
    if (Object.prototype.hasOwnProperty.call(changed, "date")) {
      const d = changed.date;
      if (d && d.toDate) setSelectedDate(d.toDate());
      else if (d) setSelectedDate(new Date(d));
      else setSelectedDate(new Date());
    }
    // run immediate re-validation for amount when cashbox or amount changes
    form.validateFields(["amount"]).catch(() => {});
  };

  const handleSubmit = async (values) => {
    // double-check remaining before confirming
    const box = cashboxes.find((cb) => cb.id === values.cashbox);
    const amt = Number(values.amount) || 0;
    if (box && amt > box.balance) {
      message.error("مقدار وارد شده بیشتر از موجودی دخل است");
      return;
    }

    Modal.confirm({
      title: "تأیید ثبت مصرف",
      content: "سیستم به‌صورت خودکار تاریخ ثبت را می‌گذارد. آیا ادامه می‌دهید؟",
      okText: "بله، ثبت کن",
      cancelText: "لغو",
      onOk: async () => {
        setSubmitting(true);
        const hide = message.loading({
          content: "در حال ثبت...",
          key: "submitting",
        });
        try {
          const selDate = values.date
            ? values.date.toDate
              ? values.date.toDate()
              : new Date(values.date)
            : selectedDate || new Date();
          const payload = {
            ...values,
            amount: Number(values.amount),
            attachments: [],
            date: selDate.toISOString(),
          };

          await expenseService.createExpense(payload);
          hide();
          message.success({
            content: "مصرف با موفقیت ثبت شد",
            key: "submitting",
          });
          form.resetFields();
          setAmountEntered(0);
          setSelectedDate(new Date());
        } catch (err) {
          hide();
          message.error({ content: "خطا در ثبت مصرف", key: "submitting" });
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const [remainingBalance, setRemainingBalance] = useState(
    selectedCashboxBalance != null
      ? selectedCashboxBalance - (amountEntered || 0)
      : null,
  );

  useEffect(() => {
    if (selectedCashboxBalance != null) {
      setRemainingBalance(selectedCashboxBalance - (amountEntered || 0));
    } else {
      setRemainingBalance(null);
    }
  }, [selectedCashboxBalance, amountEntered]);

  const prevOverRef = useRef(false);
  useEffect(() => {
    const over = remainingBalance != null && remainingBalance < 0;
    if (over && !prevOverRef.current) {
      message.warning("مقدار وارد شده بیشتر از موجودی دخل است");
    }
    prevOverRef.current = over;
  }, [remainingBalance]);

  return (
    <div>
      <Divider>ثبت مصرف جدید</Divider>

      <Row gutter={16} style={{ marginBottom: 12 }}>
        <Col xs={24} sm={8}>
          <Card>
            <div style={{ fontSize: 12, color: "#666" }}>موجودی در دخل</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              {selectedCashboxBalance != null
                ? selectedCashboxBalance.toLocaleString()
                : "نامشخص"}
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <div style={{ fontSize: 12, color: "#666" }}>مقدار وارد شده</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              {(amountEntered || 0).toLocaleString()}
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <div style={{ fontSize: 12, color: "#666" }}>مانده بعد از ثبت</div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color:
                  remainingBalance != null && remainingBalance < 0
                    ? "#d93025"
                    : "inherit",
              }}
            >
              {remainingBalance != null
                ? remainingBalance.toLocaleString()
                : "نامشخص"}
            </div>
          </Card>
        </Col>
      </Row>

  

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onValuesChange={onValuesChange}
          initialValues={{ cashbox: "1001" }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="expenseGroup"
                label={
                  <span>
                    گروپ
                    <Popover
                      content="این پول مربوط به کدام بخش است. اگر مطمئن نیستید، بعداً می‌توانید این فیلد را ویرایش کنید."
                      trigger="hover"
                    >
                      <InfoCircleOutlined style={{ marginLeft: 8 }} />
                    </Popover>
                  </span>
                }
                rules={[
                  { required: true, message: "لطفا گروپ را انتخاب کنید" },
                ]}
              >
                <Select
                  showSearch
                  placeholder="جستجو یا انتخاب گروپ"
                  loading={loadingGroups}
                  onSearch={(v) => loadGroups(v)}
                  filterOption={false}
                  optionLabelProp="label"
                  dropdownRender={(menu) => (
                    <div>
                      {menu}
                      <Divider style={{ margin: "8px 0" }}>
                        اضافه کردن گروپ
                      </Divider>
                      <div style={{ padding: 8 }}>
                        <Input
                          value={newGroupName}
                          onChange={(e) => setNewGroupName(e.target.value)}
                          placeholder="نام گروپ جدید"
                        />
                        <Button
                          type="dashed"
                          icon={<PlusOutlined />}
                          onClick={handleAddGroup}
                          block
                          style={{ marginTop: 8 }}
                        >
                          اضافه کردن
                        </Button>
                      </div>
                    </div>
                  )}
                  options={groups.map((g) => ({
                    value: g.id,
                    label: `${g.id ? g.id + " - " : ""}${g.name}${!g.active ? " (غیرفعال)" : ""}`,
                    disabled: !g.active,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="amount"
                dependencies={["cashbox"]}
                validateTrigger={["onChange", "onBlur"]}
                label={
                  <span>
                    مقدار
                    <Popover
                      content="مقدار پولی که خرج شده — فقط عدد را وارد کنید (واحد تومان/ریال در گزارش‌ها مشخص می‌شود)."
                      trigger="hover"
                    >
                      <InfoCircleOutlined style={{ marginLeft: 8 }} />
                    </Popover>
                  </span>
                }
                rules={[
                  { required: true, message: "مقدار را وارد کنید" },
                  {
                    validator: (_, value) => {
                      const amt = Number(value || 0);
                      const box = cashboxes.find(
                        (cb) => cb.id === form.getFieldValue("cashbox"),
                      );
                      if (
                        box &&
                        typeof box.balance === "number" &&
                        amt > box.balance
                      ) {
                        return Promise.reject(
                          new Error("مقدار وارد شده بیشتر از موجودی دخل است"),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                 
                  placeholder="مقدار مصرف"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                name="cashbox"
                label={
                  <span>
                    دخل
                    <Popover
                      content="صندوق یا حسابی که از آن پرداخت شده است. پیش‌فرض روی دخل عمومی تنظیم شده است."
                      trigger="hover"
                    >
                      <InfoCircleOutlined style={{ marginLeft: 8 }} />
                    </Popover>
                  </span>
                }
                rules={[{ required: true, message: "دخل را انتخاب کنید" }]}
              >
                <Select
                  placeholder="انتخاب دخل"
                  loading={loadingCashboxes}
                  onFocus={() => loadCashboxes()}
                  options={cashboxes.map((cb) => ({
                    label: `${cb.id} - ${cb.label}`,
                    value: cb.id,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="date"
                label={
                  <span>
                    تاریخ (شمسی)
                    <Popover
                      content="تاریخ ثبت را می‌توانید تغییر دهید، پیش‌فرض امروز است."
                      trigger="hover"
                    >
                      <InfoCircleOutlined style={{ marginLeft: 8 }} />
                    </Popover>
                  </span>
                }
              >
                <DatePicker
                  defaultValue={dayjs()}
                  onChange={(d) => setSelectedDate(d ? d.toDate() : null)}
                  style={{ width: "100%" }}
                />
              </Form.Item>
            
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="description"
                label={
                  <>
                    <span>
                      Description(optional)
                  </span>
                  </>
                }
              >
                <TextArea
                  Rows={1}
                  placeholder="Descriptions "

                />


              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} md={12}>
            <Button
              style={{width:"100%"}}
              type="primary"
              htmlType="submit"
              loading={submitting}
              disabled={remainingBalance != null && remainingBalance < 0}
              >
              ذخیره مصرف
            </Button>
              </Col>
            <Col xs={24} md={12}>
            <Button
              
              style={{width:"100%"}}
              htmlType="button"
              onClick={() => {
                form.resetFields();
                setAmountEntered(0);
              }}
              >
              پاک کردن
            </Button>
              </Col>
              </Row>
        </Form>
      </Card>

      <Modal
        open={editModalOpen}
        title="ویرایش گروپ"
        onCancel={() => setEditModalOpen(false)}
        onOk={saveEditGroup}
        okText="ذخیره"
      >
        <Input
          value={editingGroup?.name}
          onChange={(e) =>
            setEditingGroup((prev) => ({ ...prev, name: e.target.value }))
          }
          placeholder="نام گروپ"
        />
        <div style={{ marginTop: 8 }}>
          <label>
            <input
              type="checkbox"
              checked={editingGroup?.active}
              onChange={(e) =>
                setEditingGroup((prev) => ({
                  ...prev,
                  active: e.target.checked,
                }))
              }
            />
            &nbsp;فعال
          </label>
        </div>
      </Modal>
    </div>
  );
}
