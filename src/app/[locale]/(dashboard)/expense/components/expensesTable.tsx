// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect, useMemo } from "react";
import {
  Table,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  message,
  Space,
  Tag,
  Dropdown,
  Modal,
  Tabs,
  List,
} from "antd";
import { EditOutlined, EllipsisOutlined } from "@ant-design/icons";
import ExpenseEditModal from "./ExpenseEditModal";
import dayjs from "dayjs";
import * as expenseService from "../services/expenseService";

const { Option } = Select;
const { confirm } = Modal;

export default function EditableExpenseTable() {
  // ساده‌شده: حذف شده‌ها — ضمیمه و مرکز هزینه و حساب (GL)

  const initialGroups = [
    "معاش کارمندان",
    "کرایه دفتر",
    "برق",
    "تبلیغات",
    "حمل و نقل",
    "سایر",
  ];

  const initialCashboxes = [
    "1001 - دخل عمومی",
    "1002 - حساب بانکی",
    "1003 - دخل شعبه",
  ];

  // نمونه داده اولیه ساده (بدون attachment / costCenter / accountCode)
  const initialData = [
    {
      id: 1,
      voucherNo: "EXP-000001",
      group: "معاش کارمندان",
      amount: 5000,
      currency: "AFN",
      exchangeRate: 1,
      cashbox: "1001 - دخل عمومی",
      createdBy: "علی",
      createdAt: "2026-02-01T00:00:00Z",
      updatedBy: null,
      updatedAt: null,
      approvedBy: null,
      approvedAt: null,
      status: "draft",
      date: "2026-02-01T00:00:00Z",
      description: "پرداخت حقوق کارمندان",
      active: true,
      history: [],
    },
    {
      id: 2,
      voucherNo: "EXP-000002",
      group: "کرایه دفتر",
      amount: 2000,
      currency: "AFN",
      exchangeRate: 1,
      cashbox: "1002 - حساب بانکی",
      createdBy: "میرداد",
      createdAt: "2026-02-03T00:00:00Z",
      updatedBy: null,
      updatedAt: null,
      approvedBy: null,
      approvedAt: null,
      status: "draft",
      date: "2026-02-03T00:00:00Z",
      description: "کرایه ماهانه دفتر",
      active: true,
      history: [],
    },
  ];

  const [data, setData] = useState(initialData);
  // Modal-based edit state (we removed inline editing)
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [groups, setGroups] = useState(initialGroups);
  const [cashboxes, setCashboxes] = useState(initialCashboxes);
  const [saving, setSaving] = useState(false);
  const [currentUser] = useState("سیستم");
  // UI: filters and tabs
  const [filterSearch, setFilterSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTabKey, setActiveTabKey] = useState("list");
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [selectedLogRow, setSelectedLogRow] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const gs = await expenseService.getGroups();
        if (mounted && Array.isArray(gs))
          setGroups(gs.map((g) => (g.name ? g.name : g)));
      } catch (e) {}
      try {
        const cs = await expenseService.getCashboxes();
        if (mounted && Array.isArray(cs))
          setCashboxes(
            cs.map((c) => (c.label ? `${c.id || ""} - ${c.label}` : c)),
          );
      } catch (e) {}
    })();
    return () => (mounted = false);
  }, []);

  function generateVoucherNo() {
    return `EXP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  }

  function computeChangeDetails(original = {}, updated = {}) {
    const keys = Array.from(
      new Set([...Object.keys(original || {}), ...Object.keys(updated || {})]),
    );
    const changes = {};
    keys.forEach((k) => {
      if (k === "history") return;
      const o = original ? original[k] : undefined;
      const u = updated ? updated[k] : undefined;
      if (String(o) !== String(u)) changes[k] = [o, u];
    });
    return changes;
  }
  // Handle save coming from the modal. This will try to persist to backend
  // and always update local state so the UI stays responsive during development.
  const handleModalSave = async (updatedRow) => {
    const original = editRow || data.find((r) => r.id === updatedRow.id) || {};

    // basic validation
    if (!updatedRow.group) return message.error("گروپ ضروری است");
    if (!updatedRow.amount || Number(updatedRow.amount) <= 0)
      return message.error("مقدار باید بزرگتر از صفر باشد");
    if (!updatedRow.cashbox)
      return message.error("دخل (cashbox) را انتخاب کنید");
    if (!updatedRow.currency) return message.error("واحد پول را مشخص کنید");
    if (
      updatedRow.currency !== "AFN" &&
      (!updatedRow.exchangeRate || updatedRow.exchangeRate <= 0)
    )
      return message.error("نرخ تبدیل معتبر وارد کنید");

    setSaving(true);
    const payload = {
      ...updatedRow,
      voucherNo: updatedRow.voucherNo || generateVoucherNo(),
      updatedBy: currentUser,
      updatedAt: new Date().toISOString(),
    };

    try {
      await expenseService.createExpense(payload);
      message.success("ویرایش ذخیره شد");
    } catch (err) {
      console.warn("save to server failed, persisting locally", err);
      message.warning("ذخیره محلی انجام شد (سرور در دسترس نیست)");
    } finally {
      const now = new Date().toISOString();
      const historyEntry = {
        ts: now,
        user: currentUser,
        action: "edit",
        details: computeChangeDetails(original, updatedRow),
      };
      const newData = data.map((item) =>
        item.id === updatedRow.id
          ? {
              ...item,
              ...updatedRow,
              updatedBy: currentUser,
              updatedAt: now,
              history: [...(item.history || []), historyEntry],
            }
          : item,
      );
      const exists = newData.some((r) => r.id === updatedRow.id);
      const finalData = exists
        ? newData
        : [
            ...newData,
            {
              ...updatedRow,
              history: [...(updatedRow.history || []), historyEntry],
            },
          ];
      setData(finalData);
      setEditModalVisible(false);
      setEditRow(null);
      setSaving(false);
    }
  };

  const handleEditModalClose = () => {
    setEditModalVisible(false);
    setEditRow(null);
  };

  const columns = [
    {
      align: "center",
      title: "شماره سند",
      dataIndex: "voucherNo",
      key: "voucherNo",
      render: (val) => val || "-",
    },
    {
      align: "center",
      title: "گروپ",
      dataIndex: "group",
      key: "group",
      filters: groups.map((g) => ({ text: g, value: g })),
      onFilter: (value, record) => record.group === value,
      render: (text) => text,
    },
    {
      align: "center",
      title: "مقدار",
      dataIndex: "amount",
      key: "amount",
      render: (value) => value,
    },
    {
      align: "center",
      title: "دخل",
      dataIndex: "cashbox",
      key: "cashbox",
      render: (text) => text,
    },
    {
      align: "center",
      title: "واحد پول",
      dataIndex: "currency",
      key: "currency",
      render: (val) => val,
    },
    {
      align: "center",
      title: "نرخ تبدیل",
      dataIndex: "exchangeRate",
      key: "exchangeRate",
      render: (val) => val,
    },
    {
      align: "center",
      title: "ثبت کننده",
      dataIndex: "createdBy",
      key: "createdBy",
      render: (text) => text,
    },
    {
      align: "center",
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      render: (value) => (value ? dayjs(value).format("YYYY-MM-DD") : "-"),
    },
    {
      align: "center",
      title: "توضیحات",
      dataIndex: "description",
      key: "description",
      render: (text) => text,
    },
    {
      align: "center",
      title: "وضعیت",
      dataIndex: "status",
      key: "status",
      filters: [
        { text: "پیش‌نویس", value: "draft" },
        { text: "ثبت شده", value: "posted" },
        { text: "تایید شده", value: "approved" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status, record) =>
        status === "approved" ? (
          <Tag color="green">تایید شده</Tag>
        ) : status === "posted" ? (
          <Tag color="blue">ثبت شده</Tag>
        ) : (
          <>
            <Tag color="default">پیش‌نویس</Tag>
            {!record.active && <Tag color="red">غیرفعال</Tag>}
          </>
        ),
    },
    {
      align: "center",
      title: "عملیات",
      key: "actions",
      render: (_, record) => {
        const items = [
          { label: "مشاهده لاگ", key: "viewLog" },
          { label: "ویرایش", key: "edit", icon: <EditOutlined /> },
          { label: "تایید", key: "approve" },
          { label: "غیرفعال", key: "deactivate", danger: true },
        ];

        const onMenuClick = ({ key }) => {
          if (key === "edit") {
            // Open modal-based editor
            setEditRow(record);
            setEditModalVisible(true);
            return;
          }
          if (key === "approve") {
            const now = new Date().toISOString();
            const newData = data.map((r) =>
              r.id === record.id
                ? {
                    ...r,
                    status: "approved",
                    approvedBy: currentUser,
                    approvedAt: now,
                    history: [
                      ...(r.history || []),
                      { ts: now, user: currentUser, action: "approve" },
                    ],
                  }
                : r,
            );
            setData(newData);
            message.success("سند تایید شد");
            return;
          }
          if (key === "viewLog") {
            setSelectedLogRow(record);
            setLogModalVisible(true);
            return;
          }
          if (key === "deactivate") {
            confirm({
              title: "غیرفعال‌سازی رکورد",
              content: "آیا می‌خواهید این رکورد را غیرفعال کنید؟",
              okText: "بله",
              okType: "danger",
              onOk: () => {
                const now = new Date().toISOString();
                const newData = data.map((r) =>
                  r.id === record.id
                    ? {
                        ...r,
                        active: false,
                        status: "inactive",
                        history: [
                          ...(r.history || []),
                          { ts: now, user: currentUser, action: "deactivate" },
                        ],
                      }
                    : r,
                );
                setData(newData);
                message.success("رکورد غیرفعال شد");
              },
            });
            return;
          }
        };

        return (
          <Dropdown
            menu={{ items, onClick: onMenuClick }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Button icon={<EllipsisOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  // Apply global filters (search / group / status)
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (filterGroup !== "all" && item.group !== filterGroup) return false;
      if (filterStatus === "active" && !item.active) return false;
      if (filterStatus === "inactive" && item.active) return false;
      if (
        filterSearch &&
        !(
          String(item.description || "").includes(filterSearch) ||
          String(item.voucherNo || "").includes(filterSearch)
        )
      )
        return false;
      return true;
    });
  }, [data, filterSearch, filterGroup, filterStatus]);

  // Aggregate logs from filtered rows for the Log tab
  const logsData = useMemo(() => {
    const entries = [];
    filteredData.forEach((r) => {
      (r.history || []).forEach((h, i) =>
        entries.push({
          key: `${r.id}-${i}-${h.ts}`,
          ts: h.ts,
          user: h.user,
          action: h.action,
          details: h.details,
          voucherNo: r.voucherNo,
          rowId: r.id,
        }),
      );
    });
    return entries.sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }, [filteredData]);

  const logColumns = [
    {
      title: "تاریخ",
      dataIndex: "ts",
      key: "ts",
      render: (t) => dayjs(t).format("YYYY-MM-DD HH:mm"),
    },
    { title: "شماره سند", dataIndex: "voucherNo", key: "voucherNo" },
    { title: "کاربر", dataIndex: "user", key: "user" },
    { title: "عملیات", dataIndex: "action", key: "action" },
    {
      title: "جزئیات",
      dataIndex: "details",
      key: "details",
      render: (d) =>
        typeof d === "object" ? JSON.stringify(d) : String(d || "-"),
    },
    {
      title: "عملیات",
      key: "view",
      render: (_, rec) => (
        <Button
          size="small"
          onClick={() => {
            const row = data.find((r) => r.id === rec.rowId);
            setSelectedLogRow(row || null);
            setLogModalVisible(true);
            setActiveTabKey("log");
          }}
        >
          جزئیات
        </Button>
      ),
    },
  ];

  return (
    <div className="my-10">
      <div className=" w-full flex justify-center gap-4 my-4">
        <Input
          placeholder="جستجو در شرح یا شماره سند"
          allowClear
          value={filterSearch}
          onChange={(e) => setFilterSearch(e.target.value)}
          style={{ width: 260 }}
        />
        <Select
          style={{ width: 220 }}
          value={filterGroup}
          onChange={(v) => setFilterGroup(v)}
        >
          <Option value="all">همه گروپ‌ها</Option>
          {groups.map((g) => (
            <Option key={g} value={g}>
              {g}
            </Option>
          ))}
        </Select>
        <Select
          style={{ width: 160 }}
          value={filterStatus}
          onChange={(v) => setFilterStatus(v)}
        >
          <Option value="all">همه وضعیت‌ها</Option>
          <Option value="active">فعال</Option>
          <Option value="inactive">غیرفعال</Option>
        </Select>
      </div>

      <Tabs
        activeKey={activeTabKey}
        onChange={(k) => setActiveTabKey(k)}
        type="card"
        items={[
          {
            key: "list",
            label: "لیست مصارف",
            children: (
              <Table
                dataSource={filteredData}
                columns={columns}
                rowKey="id"
                bordered
                size="small"
                pagination={{ pageSize: 10 }}
                scroll={{ x: "max-content" }}
                rowClassName={(rec) =>
                  rec && !rec.active ? "row-inactive" : ""
                }
              />
            ),
          },
          {
            key: "log",
            label: "تاریخچه تغییرات",
            children: (
              <Table
                dataSource={logsData}
                columns={logColumns}
                rowKey="key"
                bordered
                size="small"
                pagination={{ pageSize: 10 }}
                locale={{ emptyText: "لاگ موجود نیست" }}
              />
            ),
          },
        ]}
      />

      <Modal
        open={logModalVisible}
        title={`لاگ ${selectedLogRow ? selectedLogRow.voucherNo : ""}`}
        footer={<Button onClick={() => setLogModalVisible(false)}>بستن</Button>}
        onCancel={() => setLogModalVisible(false)}
      >
        <List
          dataSource={(selectedLogRow && selectedLogRow.history) || []}
          renderItem={(h) => (
            <List.Item key={h.ts}>
              <List.Item.Meta
                title={`${dayjs(h.ts).format("YYYY-MM-DD HH:mm")} — ${h.user} — ${h.action}`}
                description={
                  typeof h.details === "object"
                    ? JSON.stringify(h.details)
                    : String(h.details || "-")
                }
              />
            </List.Item>
          )}
        />
      </Modal>
      <ExpenseEditModal
        open={editModalVisible}
        onClose={handleEditModalClose}
        onSave={handleModalSave}
        initialValues={editRow}
        groups={groups}
        cashboxes={cashboxes}
        saving={saving}
      />
    </div>
  );
}
