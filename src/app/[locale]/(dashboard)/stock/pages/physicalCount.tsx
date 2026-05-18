// @ts-nocheck
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Table,
  InputNumber,
  Tag,
  Spin,
  Card,
  Button,
  message,
  Space,
  Divider,
  Select,
  Input,
  DatePicker,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const { Option } = Select;
const { RangePicker } = DatePicker;

/* =========================
   Static Data
========================= */

const warehouses = ["مرکزی", "شعبه 1", "شعبه 2"];
const currentUser = "admin";

/* =========================
   Fake Inventory
========================= */

const fetchInventory = () =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, name: "کابل USB", systemQty: 50, unit: "عدد", warehouse: "مرکزی" },
        { id: 2, name: "هارد اکسترنال", systemQty: 120, unit: "عدد", warehouse: "مرکزی" },
        { id: 3, name: "ماوس", systemQty: 70, unit: "عدد", warehouse: "شعبه 1" },
      ]);
    }, 500);
  });

const InventoryAdjustment = () => {
  const [data, setData] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reasons, setReasons] = useState([
    "کالای آسیب‌دیده",
    "خطای شمارش",
    "کسری / سرقت",
    "انقضا",
    "خطای سیستمی",
  ]);

  const [newReason, setNewReason] = useState("");
  const inputRef = useRef(null);

  /* ========= Main Filters ========= */
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [searchText, setSearchText] = useState("");

  /* ========= History Filters ========= */
  const [filterUser, setFilterUser] = useState(null);
  const [filterReason, setFilterReason] = useState(null);
  const [filterWarehouse, setFilterWarehouse] = useState(null);
  const [filterItem, setFilterItem] = useState("");
  const [filterReference, setFilterReference] = useState("");
  const [filterDateRange, setFilterDateRange] = useState(null);




  /* =========================
   Export Excel
========================= */

  const handleExportExcel = () => {
    if (filteredHistory.length === 0) {
      message.warning("داده‌ای برای خروجی وجود ندارد");
      return;
    }

    const exportData = filteredHistory.map((item) => ({
      "شماره سند": item.referenceNo,
      "تاریخ": item.dateTime.toLocaleString("fa-IR"),
      "کاربر": item.createdBy,
      "نام کالا": item.name,
      "انبار": item.warehouse,
      "علت": item.reason,
      "موجودی قبلی": item.systemQty,
      "موجودی جدید": item.physicalQty,
      "اختلاف": item.difference,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Adjustment History");

    XLSX.writeFile(
      workbook,
      `Adjustment_History_${Date.now()}.xlsx`
    );
  };


  /* =========================
     Export PDF
  ========================= */

  const handleExportPDF = () => {
    if (filteredHistory.length === 0) {
      message.warning("داده‌ای برای خروجی وجود ندارد");
      return;
    }

    const doc = new jsPDF();

    const tableColumn = [
      "شماره سند",
      "تاریخ",
      "کاربر",
      "نام کالا",
      "انبار",
      "علت",
      "قبلی",
      "جدید",
      "اختلاف",
    ];

    const tableRows = filteredHistory.map((item) => [
      item.referenceNo,
      item.dateTime.toLocaleString("fa-IR"),
      item.createdBy,
      item.name,
      item.warehouse,
      item.reason,
      item.systemQty,
      item.physicalQty,
      item.difference,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 8 },
    });

    doc.save(`Adjustment_History_${Date.now()}.pdf`);
  };

  useEffect(() => {
    fetchInventory().then((inventory) => {
      const init = inventory.map((item) => ({
        ...item,
        physicalQty: item.systemQty,
        reason: null,
      }));
      setData(init);
      setLoading(false);
    });
  }, []);

  /* =========================
     Inventory Filter
  ========================= */

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const byWarehouse = selectedWarehouse
        ? item.warehouse === selectedWarehouse
        : true;

      const bySearch = item.name
        .toLowerCase()
        .includes(searchText.toLowerCase());

      return byWarehouse && bySearch;
    });
  }, [data, selectedWarehouse, searchText]);

  /* =========================
     Save
  ========================= */

  const handleSaveChanges = () => {
    const changedItems = data.filter(
      (item) => item.physicalQty !== item.systemQty
    );

    if (changedItems.length === 0) {
      message.warning("هیچ اختلافی وجود ندارد");
      return;
    }

    for (let item of changedItems) {
      if (!item.reason) {
        message.error(`علت اصلاح برای ${item.name} انتخاب نشده`);
        return;
      }
    }

    const now = new Date();
    const referenceNo = "ADJ-" + Date.now();

    const newRecords = changedItems.map((item) => ({
      id: crypto.randomUUID(),
      referenceNo,
      dateTime: now,
      createdBy: currentUser,
      difference: item.physicalQty - item.systemQty,
      ...item,
    }));

    setHistory((prev) => [...prev, ...newRecords]);

    setData((prev) =>
      prev.map((item) =>
        item.physicalQty !== item.systemQty
          ? {
            ...item,
            systemQty: item.physicalQty,
            reason: null,
          }
          : item
      )
    );

    message.success("اصلاح ثبت شد");
  };

  /* =========================
     Add Custom Reason
  ========================= */

  const addReason = (e) => {
    e.preventDefault();
    if (!newReason) return;
    setReasons([...reasons, newReason]);
    setNewReason("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  /* =========================
     History Filter Logic
  ========================= */

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const byUser = filterUser ? item.createdBy === filterUser : true;
      const byReason = filterReason ? item.reason === filterReason : true;
      const byWarehouse = filterWarehouse
        ? item.warehouse === filterWarehouse
        : true;
      const byItem = filterItem
        ? item.name.toLowerCase().includes(filterItem.toLowerCase())
        : true;
      const byReference = filterReference
        ? item.referenceNo
          .toLowerCase()
          .includes(filterReference.toLowerCase())
        : true;
      const byDate =
        filterDateRange && filterDateRange.length === 2
          ? item.dateTime >= filterDateRange[0].toDate() &&
          item.dateTime <= filterDateRange[1].toDate()
          : true;

      return (
        byUser &&
        byReason &&
        byWarehouse &&
        byItem &&
        byReference &&
        byDate
      );
    });
  }, [
    history,
    filterUser,
    filterReason,
    filterWarehouse,
    filterItem,
    filterReference,
    filterDateRange,
  ]);

  /* =========================
     Columns
  ========================= */

  const columns = [
    { title: "نام کالا", dataIndex: "name", align: "center" },
    { title: "انبار", dataIndex: "warehouse", align: "center" },
    { title: "موجودی سیستم", dataIndex: "systemQty", align: "center" },
    {
      title: "موجودی واقعی",
      align: "center",
      render: (_, record) => (
        <InputNumber
          min={0}
          value={record.physicalQty}
          onChange={(val) =>
            setData((prev) =>
              prev.map((item) =>
                item.id === record.id
                  ? { ...item, physicalQty: val ?? 0 }
                  : item
              )
            )
          }
        />
      ),
    },
    {
      title: "اختلاف",
      align: "center",
      render: (_, record) => {
        const diff = record.physicalQty - record.systemQty;
        return diff > 0 ? (
          <Tag color="green">+{diff}</Tag>
        ) : diff < 0 ? (
          <Tag color="red">{diff}</Tag>
        ) : (
          <Tag>{diff}</Tag>
        );
      },
    },
    {
      title: "موجودی بعد از ثبت",
      align: "center",
      render: (_, record) => (
        <Tag color="blue">{record.physicalQty}</Tag>
      ),
    },
    {
      title: "علت اصلاح",
      align: "center",
      render: (_, record) => (
        <Select
          style={{ width: 220 }}
          value={record.reason}
          popupRender={(menu) => (
            <>
              {menu}
              <Divider style={{ margin: "8px 0" }} />
              <Space style={{ padding: "0 8px 4px" }}>
                <Input
                  placeholder="علت جدید"
                  ref={inputRef}
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                />
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={addReason}
                >
                  افزودن
                </Button>
              </Space>
            </>
          )}
          options={reasons.map((r) => ({
            label: r,
            value: r,
          }))}
          onChange={(val) =>
            setData((prev) =>
              prev.map((item) =>
                item.id === record.id ? { ...item, reason: val } : item
              )
            )
          }
        />
      ),
    },
  ];

  const historyColumns = [
    { title: "شماره سند", dataIndex: "referenceNo", align: "center" },
    {
      title: "تاریخ",
      align: "center",
      render: (_, r) => r.dateTime.toLocaleString("fa-IR"),
    },
    { title: "کاربر", dataIndex: "createdBy", align: "center" },
    { title: "نام کالا", dataIndex: "name", align: "center" },
    { title: "انبار", dataIndex: "warehouse", align: "center" },
    { title: "علت", dataIndex: "reason", align: "center" },
    { title: "قبلی", dataIndex: "systemQty", align: "center" },
    { title: "جدید", dataIndex: "physicalQty", align: "center" },
    {
      title: "اختلاف",
      dataIndex: "difference",
      align: "center",
      render: (d) =>
        d > 0 ? <Tag color="green">+{d}</Tag> : <Tag color="red">{d}</Tag>,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="اصلاح موجودی"
        extra={
          <Space>
            <Select
              placeholder="انبار"
              allowClear
              style={{ width: 140 }}
              onChange={setSelectedWarehouse}
            >
              {warehouses.map((w) => (
                <Option key={w} value={w}>
                  {w}
                </Option>
              ))}
            </Select>

            <Input
              placeholder="جستجو"
              style={{ width: 180 }}
              onChange={(e) => setSearchText(e.target.value)}
            />

            <Button type="primary" onClick={handleSaveChanges}>
              ثبت اصلاح
            </Button>
          </Space>
        }
      >
        {loading ? (
          <Spin />
        ) : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={filteredData}
            pagination={false}
          />
        )}
      </Card>

      <Divider />

      <Card title="تاریخچه اصلاحات">
        
        <Space wrap style={{ marginBottom: 16 }}>
          <Select placeholder="کاربر" allowClear onChange={setFilterUser}>
            <Option value="admin">admin</Option>
          </Select>

          <Select placeholder="علت" allowClear onChange={setFilterReason}>
            {reasons.map((r) => (
              <Option key={r} value={r}>
                {r}
              </Option>
            ))}
          </Select>

          <Select placeholder="انبار" allowClear onChange={setFilterWarehouse}>
            {warehouses.map((w) => (
              <Option key={w} value={w}>
                {w}
              </Option>
            ))}
          </Select>

          <Input
            placeholder="نام کالا"
            onChange={(e) => setFilterItem(e.target.value)}
          />

          <Input
            placeholder="شماره سند"
            onChange={(e) => setFilterReference(e.target.value)}
          />

          <RangePicker onChange={setFilterDateRange} />
           <Space>
              <Button onClick={handleExportExcel}>
                Export Excel
              </Button>
              <Button onClick={handleExportPDF}>
                Export PDF
              </Button>
            </Space>
        </Space>

        <Table
          rowKey="id"
          columns={historyColumns}
          dataSource={filteredHistory}
          pagination={{ pageSize: 5 }}
        />
      </Card>
    </div>
  );
};

export default InventoryAdjustment;