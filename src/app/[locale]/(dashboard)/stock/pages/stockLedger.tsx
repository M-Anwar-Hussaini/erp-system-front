// @ts-nocheck
// pages/stock-ledger.js
import React, { useRef, useState, useMemo } from "react";
import {
  Card,
  Row,
  Col,
  Input,
  Select,
  DatePicker,
  Table,
  Typography,
  Tag,
  Button,
  Tooltip,
} from "antd";
import {
  DownloadOutlined,
  FilePdfOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Tour } from "antd";

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

// نمونه داده
const mockData = [
  {
    key: "1",
    itemCode: "STK001",
    itemName: "Item A",
    date: "2026-02-01",
    type: "IN",
    quantity: 50,
    balance: 150,
    location: "Warehouse 1",
    unitPrice: 10,
  },
  {
    key: "2",
    itemCode: "STK002",
    itemName: "Item B",
    date: "2026-02-05",
    type: "OUT",
    quantity: 20,
    balance: 80,
    location: "Warehouse 2",
    unitPrice: 15,
  },
];

// Tag نوع تراکنش
const typeTag = (type) => {
  if (type === "IN") return <Tag color="green">ورود</Tag>;
  if (type === "OUT") return <Tag color="red">خروج</Tag>;
  return <Tag color="blue">{type}</Tag>;
};

export default function StockLedger() {
  const [filters, setFilters] = useState({
    search: "",
    location: "",
    dateRange: [],
  });

  // Tour
  const [tourOpen, setTourOpen] = useState(false);
  const refFilters = useRef(null);
  const refCards = useRef(null);
  const refTable = useRef(null);
  const refExportExcel = useRef(null);
  const refExportPdf = useRef(null);

  // Refs برای ستون‌های جدول
  const refItemCode = useRef(null);
  const refItemName = useRef(null);
  const refDate = useRef(null);
  const refType = useRef(null);
  const refQuantity = useRef(null);
  const refBalance = useRef(null);
  const refLocation = useRef(null);
  const refUnitPrice = useRef(null);
  const refTotalValue = useRef(null);

  const tourSteps = [
    {
      title: "فیلترها",
      description:
        "از این بخش برای جستجو و اعمال فیلتر روی کالا، انبار و بازه تاریخ استفاده کنید.",
      target: () => refFilters.current,
    },
    {
      title: "کارت‌های خلاصه",
      description:
        "نمایش خلاصه کل ورود، خروج و موجودی کل کالاهای فیلتر شده.",
      target: () => refCards.current,
    },
    // ستون‌های جدول
    {
      title: "کد کالا",
      description: "کد یکتای هر کالا برای شناسایی سریع.",
      target: () => refItemCode.current,
    },
    {
      title: "نام کالا",
      description: "نام کالا برای شناسایی بصری و گزارش‌دهی.",
      target: () => refItemName.current,
    },
    {
      title: "تاریخ",
      description: "تاریخ انجام تراکنش برای ترتیب‌دهی و بررسی گردش کالا.",
      target: () => refDate.current,
    },
    {
      title: "نوع تراکنش",
      description:
        "مشخص می‌کند تراکنش ورود (سبز) یا خروج (قرمز) بوده است.",
      target: () => refType.current,
    },
    {
      title: "تعداد",
      description: "تعداد کالا در تراکنش برای محاسبه موجودی و تحلیل مصرف.",
      target: () => refQuantity.current,
    },
    {
      title: "مانده",
      description:
        "موجودی کالا پس از تراکنش. کمتر از حد مجاز با رنگ قرمز هشدار داده می‌شود.",
      target: () => refBalance.current,
    },
    {
      title: "انبار",
      description: "محل نگهداری کالا. بررسی موجودی در انبارهای مختلف.",
      target: () => refLocation.current,
    },
    {
      title: "قیمت واحد",
      description: "قیمت هر واحد کالا در تراکنش.",
      target: () => refUnitPrice.current,
    },
    {
      title: "ارزش کل",
      description: "تعداد × قیمت واحد برای بررسی ارزش مالی تراکنش.",
      target: () => refTotalValue.current,
    },
    {
      title: "Export Excel",
      description: "خروجی Excel از داده‌های فیلتر شده.",
      target: () => refExportExcel.current,
    },
    {
      title: "Export PDF",
      description: "خروجی PDF از جدول.",
      target: () => refExportPdf.current,
    },
  ];

  const filteredData = useMemo(() => {
    return mockData.filter((item) => {
      const matchesSearch =
        item.itemName.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.itemCode.toLowerCase().includes(filters.search.toLowerCase());

      const matchesLocation =
        !filters.location || item.location === filters.location;

      let matchesDate = true;
      if (filters.dateRange.length === 2) {
        const itemDate = new Date(item.date);
        const [start, end] = filters.dateRange;
        matchesDate =
          itemDate >= start.toDate() && itemDate <= end.toDate();
      }

      return matchesSearch && matchesLocation && matchesDate;
    });
  }, [filters]);

  const exportToExcel = () => {
    const wsData = filteredData.map((item) => ({
      "کد کالا": item.itemCode,
      "نام کالا": item.itemName,
      "تاریخ": item.date,
      "نوع تراکنش": item.type === "IN" ? "ورود" : "خروج",
      "تعداد": item.quantity,
      "مانده": item.balance,
      "انبار": item.location,
      "قیمت واحد": item.unitPrice,
      "ارزش کل": item.quantity * item.unitPrice,
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "StockLedger");
    XLSX.writeFile(wb, "StockLedger.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Stock Ledger Report", 14, 20);

    const tableColumn = [
      "کد کالا",
      "نام کالا",
      "تاریخ",
      "نوع تراکنش",
      "تعداد",
      "مانده",
      "انبار",
      "قیمت واحد",
      "ارزش کل",
    ];

    const tableRows = filteredData.map((item) => [
      item.itemCode,
      item.itemName,
      item.date,
      item.type === "IN" ? "ورود" : "خروج",
      item.quantity,
      item.balance,
      item.location,
      item.unitPrice,
      item.quantity * item.unitPrice,
    ]);

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      styles: { fontSize: 8 },
    });

    doc.save("StockLedger.pdf");
  };

  const columns = [
    {
      align: "center",
      title: "کد کالا",
      dataIndex: "itemCode",
      key: "itemCode",
      sorter: (a, b) => a.itemCode.localeCompare(b.itemCode),
      render: (text) => <div ref={refItemCode}>{text}</div>,
    },
    {
      align: "center",
      title: "نام کالا",
      dataIndex: "itemName",
      key: "itemName",
      sorter: (a, b) => a.itemName.localeCompare(b.itemName),
      render: (text) => <div ref={refItemName}>{text}</div>,
    },
    {
      align: "center",
      title: "تاریخ",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      render: (text) => <div ref={refDate}>{text}</div>,
    },
    {
      align: "center",
      title: "نوع تراکنش",
      dataIndex: "type",
      key: "type",
      filters: [
        { text: "ورود", value: "IN" },
        { text: "خروج", value: "OUT" },
      ],
      onFilter: (value, record) => record.type === value,
      render: (type) => <div ref={refType}>{typeTag(type)}</div>,
    },
    {
      align: "center",
      title: "تعداد",
      dataIndex: "quantity",
      key: "quantity",
      sorter: (a, b) => a.quantity - b.quantity,
      render: (text) => <div ref={refQuantity}>{text}</div>,
    },
    {
      align: "center",
      title: "مانده",
      dataIndex: "balance",
      key: "balance",
      sorter: (a, b) => a.balance - b.balance,
      render: (text) => (
        <div ref={refBalance}>
          <Text strong style={{ color: text < 20 ? "red" : "inherit" }}>
            {text}
          </Text>
        </div>
      ),
    },
    {
      align: "center",
      title: "انبار",
      dataIndex: "location",
      key: "location",
      filters: [
        { text: "Warehouse 1", value: "Warehouse 1" },
        { text: "Warehouse 2", value: "Warehouse 2" },
      ],
      onFilter: (value, record) => record.location === value,
      render: (text) => <div ref={refLocation}>{text}</div>,
    },
    {
      align: "center",
      title: "قیمت واحد",
      dataIndex: "unitPrice",
      key: "unitPrice",
      sorter: (a, b) => a.unitPrice - b.unitPrice,
      render: (text) => <div ref={refUnitPrice}>{text}</div>,
    },
    {
      align: "center",
      title: "ارزش کل",
      key: "totalValue",
      sorter: (a, b) => a.quantity * a.unitPrice - b.quantity * b.unitPrice,
      render: (_, record) => <div ref={refTotalValue}>{record.quantity * record.unitPrice}</div>,
    },
  ];

  const totalIn = filteredData
    .filter((d) => d.type === "IN")
    .reduce((sum, d) => sum + d.quantity, 0);
  const totalOut = filteredData
    .filter((d) => d.type === "OUT")
    .reduce((sum, d) => sum + d.quantity, 0);
  const totalBalance = filteredData.reduce((sum, d) => sum + d.balance, 0);

  return (
    <div style={{}}>
      <Card
        title={
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            دفتر حساب موجودی (Stock Ledger)
            <Tooltip title="راهنمای استفاده">
              <Button
                type="text"
                icon={<InfoCircleOutlined />}
                onClick={() => setTourOpen(true)}
              />
            </Tooltip>
          </div>
        }
        variant={false}
      >
        {/* فیلترها */}
        <Row gutter={16} style={{ marginBottom: 16 }} ref={refFilters}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="جستجوی کالا"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="انتخاب انبار"
              style={{ width: "100%" }}
              value={filters.location || undefined}
              onChange={(value) => setFilters({ ...filters, location: value })}
              allowClear
            >
              <Option value="Warehouse 1">Warehouse 1</Option>
              <Option value="Warehouse 2">Warehouse 2</Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <RangePicker
              style={{ width: "100%" }}
              value={filters.dateRange}
              onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
            />
          </Col>
          <Col xs={24} sm={24} md={5} className="mx-4" style={{ display: "flex", justifyContent: "flex-end", }}>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={exportToExcel}
              ref={refExportExcel}
              style={{ marginRight: 8 }}
            >
              Export Excel
            </Button>
            <Button
              type="primary"
              icon={<FilePdfOutlined />}
              onClick={exportToPDF}
              ref={refExportPdf}
            >
              Export PDF
            </Button>
          </Col>
        </Row>

        {/* کارت‌ها */}
        <Row gutter={16} style={{ marginBottom: 16 }} ref={refCards}>
          <Col xs={24} sm={8}>
            <Card  >
              <Text strong>کل ورود:</Text> {totalIn}
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card  >
              <Text strong>کل خروج:</Text> {totalOut}
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card  >
              <Text strong>مانده کل:</Text> {totalBalance}
            </Card>
          </Col>
        </Row>

        {/* جدول */}
        <div ref={refTable}>
          <Table
            columns={columns}
            dataSource={filteredData}
            pagination={false}
            bordered
            size="small"
          />
        </div>

        {/* Tour */}
        <Tour
          open={tourOpen}
          onClose={() => setTourOpen(false)}
          steps={tourSteps}
          indicatorsRender={(current, total) => (
            <span>
              {current + 1} / {total}
            </span>
          )}
        />
      </Card>
    </div>
  );
}