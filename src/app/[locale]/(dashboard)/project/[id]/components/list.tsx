// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState, useRef } from "react";
import { Tabs, Table, Popover, Tag, Input, Button, Space, Modal } from "antd";
import { SearchOutlined } from "@ant-design/icons";

// List component: shows project reports and details in Tabs.
// Tabs: همه (All), رسیدها (Receipts), مصارف (Expenses), تاریخچه ویرایش‌ها (Edit History).
// This component uses mock data by default. Replace the mock-loading in useEffect
// with real service calls (in the module's services/) when backend is available.
const List = ({ projectId = null, data = null }) => {
  // loading state for tables
  const [loading, setLoading] = useState(true);

  // data arrays for each table
  const [receipts, setReceipts] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [history, setHistory] = useState([]);

  // Format numbers for Persian locale
  const formatCurrency = (v) => {
    const n = typeof v === "number" ? v : Number(v || 0);
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch (e) {
      return n.toLocaleString();
    }
  };

  // State for showing full note in a modal (we don't display full text directly in Popover)
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [activeNote, setActiveNote] = useState("");

  const openNoteModal = (note) => {
    const content =
      typeof note === "string" ? note : JSON.stringify(note, null, 2);
    setActiveNote(content || "");
    setNoteModalVisible(true);
  };

  const closeNoteModal = () => {
    setNoteModalVisible(false);
    setActiveNote("");
  };

  // Column search state and helpers (used to add filters inside table columns)
  const searchInput = useRef(null);
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

  const handleReset = (clearFilters, confirm) => {
    clearFilters();
    setSearchText("");
    confirm();
  };

  const getColumnSearchProps = (dataIndex, placeholder) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }) => (
      <div style={{ padding: 8 }}>
        <Input
          ref={searchInput}
          placeholder={placeholder || `جستجو ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            جستجو
          </Button>
          <Button
            onClick={() => handleReset(clearFilters, confirm)}
            size="small"
            style={{ width: 90 }}
          >
            پاک‌سازی
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1890ff" : undefined }} />
    ),
    onFilter: (value, record) => {
      const recordValue = record[dataIndex];
      if (recordValue === undefined || recordValue === null) return false;
      return String(recordValue)
        .toLowerCase()
        .includes(String(value).toLowerCase());
    },
    onFilterDropdownVisibleChange: (visible) => {
      if (visible) {
        setTimeout(
          () => searchInput.current && searchInput.current.select(),
          100,
        );
      }
    },
  });

  // Load data (mock). In a real app this should call a service under
  // src/app/project/services and set loading accordingly.
  useEffect(() => {
    setLoading(true);
    if (data) {
      setReceipts(data.receipts ?? []);
      setExpenses(data.expenses ?? []);
      setHistory(data.history ?? []);
      setLoading(false);
      return;
    }

    // Mock sample data to demonstrate the tables and columns
    const mockReceipts = [
      {
        key: "r1",
        date: "2026-04-28",
        amount: 5000000,
        source: "مشتری A",
        ref: "RCPT-001",
        note: "پرداخت اولیه بابت قرارداد",
      },
      {
        key: "r2",
        date: "2026-04-15",
        amount: 2000000,
        source: "مشتری B",
        ref: "RCPT-002",
        note: "قسط دوم",
      },
    ];

    const mockExpenses = [
      {
        key: "e1",
        date: "2026-04-20",
        amount: 1200000,
        category: "خرید مصالح",
        vendor: "فروشگاه X",
        note: "خرید تیرآهن و سیمان",
      },
      {
        key: "e2",
        date: "2026-04-10",
        amount: 300000,
        category: "هزینه حمل",
        vendor: "شرکت حمل",
        note: "هزینه ارسال مواد",
      },
    ];

    const mockHistory = [
      {
        key: "h1",
        date: "2026-04-21",
        user: "ali",
        field: "contractAmount",
        oldValue: "10000000",
        newValue: "12000000",
        note: "افزایش قرارداد به‌دلیل اضافه‌کاری",
      },
      {
        key: "h2",
        date: "2026-04-12",
        user: "sara",
        field: "status",
        oldValue: "در حال کار",
        newValue: "تعطیل",
        note: "تغییر وضعیت به صورت آزمایشی",
      },
    ];

    // Simulate async load
    const t = setTimeout(() => {
      setReceipts(mockReceipts);
      setExpenses(mockExpenses);
      setHistory(mockHistory);
      setLoading(false);
    }, 250);

    return () => clearTimeout(t);
  }, [projectId, data]);

  // Merge receipts and expenses for the "All" tab, sorting by date desc
  const allItems = [
    ...receipts.map((r) => ({ ...r, type: "رسید" })),
    ...expenses.map((e) => ({ ...e, type: "مصرف" })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Common render for note column: show a short preview inline (no icon)
  // and display the full text on hover via Popover. A separate modal
  // is available for viewing the full content.
  const renderNote = (text) => {
    const raw =
      text == null
        ? ""
        : typeof text === "string"
          ? text
          : JSON.stringify(text);
    const preview = raw.length > 120 ? raw.slice(0, 120) + "..." : raw;

    return (
      <Popover
        content={
          <div style={{ maxWidth: 480 }}>
            <div style={{ marginBottom: 6, color: "#6b6b6b" }}>متن کامل:</div>
            <div
              style={{
                whiteSpace: "pre-wrap",
                maxHeight: 320,
                overflow: "auto",
              }}
            >
              {raw}
            </div>
            <div style={{ marginTop: 8, textAlign: "left" }}>
              <Button type="link" onClick={() => openNoteModal(raw)}>
                مشاهده در پنجرهٔ کامل
              </Button>
            </div>
          </div>
        }
        title="جزئیات"
        trigger="hover"
      >
        <div
          style={{
            maxWidth: 360,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            cursor: "default",
          }}
        >
          {preview || <span style={{ color: "#999" }}>—</span>}
        </div>
      </Popover>
    );
  };

  // Columns for each table
  const allColumns = [
    {
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      ...getColumnSearchProps("date", "تاریخ"),
    },
    {
      title: "نوع",
      dataIndex: "type",
      key: "type",
      render: (t) => <Tag>{t}</Tag>,
      filters: [
        { text: "رسید", value: "رسید" },
        { text: "مصرف", value: "مصرف" },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: "مبلغ",
      dataIndex: "amount",
      key: "amount",
      render: (v) => formatCurrency(v),
      ...getColumnSearchProps("amount", "مبلغ"),
    },
    {
      title: "مرجع / طرف",
      dataIndex: "source",
      key: "source",
      ...getColumnSearchProps("source", "مرجع / طرف"),
    },
    {
      title: "جزئیات",
      dataIndex: "note",
      key: "note",
      render: renderNote,
      ...getColumnSearchProps("note", "جزئیات"),
    },
  ];

  const receiptsColumns = [
    {
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      ...getColumnSearchProps("date", "تاریخ"),
    },
    {
      title: "مبلغ",
      dataIndex: "amount",
      key: "amount",
      render: (v) => formatCurrency(v),
      ...getColumnSearchProps("amount", "مبلغ"),
    },
    {
      title: "طرف حساب",
      dataIndex: "source",
      key: "source",
      ...getColumnSearchProps("source", "طرف حساب"),
    },
    {
      title: "شماره رسید",
      dataIndex: "ref",
      key: "ref",
      ...getColumnSearchProps("ref", "شماره رسید"),
    },
    {
      title: "جزئیات",
      dataIndex: "note",
      key: "note",
      render: renderNote,
      ...getColumnSearchProps("note", "جزئیات"),
    },
  ];

  const expensesColumns = [
    {
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      ...getColumnSearchProps("date", "تاریخ"),
    },
    {
      title: "مبلغ",
      dataIndex: "amount",
      key: "amount",
      render: (v) => formatCurrency(v),
      ...getColumnSearchProps("amount", "مبلغ"),
    },
    {
      title: "دسته‌بندی",
      dataIndex: "category",
      key: "category",
      ...getColumnSearchProps("category", "دسته‌بندی"),
    },
    {
      title: "فروشنده / طرف",
      dataIndex: "vendor",
      key: "vendor",
      ...getColumnSearchProps("vendor", "فروشنده / طرف"),
    },
    {
      title: "جزئیات",
      dataIndex: "note",
      key: "note",
      render: renderNote,
      ...getColumnSearchProps("note", "جزئیات"),
    },
  ];

  const historyColumns = [
    {
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      ...getColumnSearchProps("date", "تاریخ"),
    },
    {
      title: "کاربر",
      dataIndex: "user",
      key: "user",
      ...getColumnSearchProps("user", "کاربر"),
    },
    {
      title: "فیلد",
      dataIndex: "field",
      key: "field",
      ...getColumnSearchProps("field", "فیلد"),
    },
    {
      title: "مقدار قبلی",
      dataIndex: "oldValue",
      key: "oldValue",
      ...getColumnSearchProps("oldValue", "مقدار قبلی"),
    },
    {
      title: "مقدار جدید",
      dataIndex: "newValue",
      key: "newValue",
      ...getColumnSearchProps("newValue", "مقدار جدید"),
    },
    {
      title: "توضیحات",
      dataIndex: "note",
      key: "note",
      render: renderNote,
      ...getColumnSearchProps("note", "توضیحات"),
    },
  ];

  return (
    <div className="p-4 bg-white rounded-lg">
      <Tabs defaultActiveKey="all" size="medium" type="card">
        <Tabs.TabPane tab="همه" key="all">
          <Table
            size="small"
            bordered
            columns={allColumns}
            dataSource={allItems}
            loading={loading}
            pagination={{ pageSize: 6 }}
            rowKey={(r) => r.key}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab="رسیدها" key="receipts">
          <Table
            size="small"
            bordered
            columns={receiptsColumns}
            dataSource={receipts}
            loading={loading}
            pagination={{ pageSize: 6 }}
            rowKey={(r) => r.key}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab="مصارف" key="expenses">
          <Table
            size="small"
            bordered
            columns={expensesColumns}
            dataSource={expenses}
            loading={loading}
            pagination={{ pageSize: 6 }}
            rowKey={(r) => r.key}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab="تاریخچه ویرایش‌ها" key="history">
          <Table
            size="small"
            bordered
            columns={historyColumns}
            dataSource={history}
            loading={loading}
            pagination={{ pageSize: 6 }}
            rowKey={(r) => r.key}
          />
        </Tabs.TabPane>
      </Tabs>
      {/* Modal to display full note text when user requests it */}
      <Modal
        title="جزئیات"
        open={noteModalVisible}
        onCancel={closeNoteModal}
        footer={[
          <Button key="close" onClick={closeNoteModal}>
            بستن
          </Button>,
        ]}
      >
        <div style={{ whiteSpace: "pre-wrap" }}>{activeNote}</div>
      </Modal>
    </div>
  );
};

export default List;
