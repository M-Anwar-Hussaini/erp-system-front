// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState, useMemo } from "react";
import {
  Table,
  Spin,
  Card,
  Button,
  Space,
  Select,
  Input,
  Switch,
  Popconfirm,
  Tag,
  Row,
  Col,
  Statistic,
  message,
  Skeleton,
  Tabs,
} from "antd";
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useRouter } from "next/navigation";
import { fetchInventory } from "../services/stockService";
const { Option } = Select;

/* ============================= FIFO ============================= */

const applyFIFO = (bills, currentStock) => {
  const totalPurchased = bills.reduce((s, b) => s + b.qty, 0);
  let totalSold = totalPurchased - currentStock;

  return bills.map((bill) => {
    let sold = 0;
    if (totalSold > 0) {
      sold = Math.min(bill.qty, totalSold);
      totalSold -= sold;
    }

    return {
      ...bill,
      soldQty: sold,
      remainingQty: bill.qty - sold,
      total: bill.qty * bill.unitPrice,
    };
  });
};

/* ============================= Component ============================= */

const StockDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [warehouse, setWarehouse] = useState("all");
  const [status, setStatus] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  const router = useRouter();

  useEffect(() => {
    fetchInventory().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  /* ============================= Status ============================= */

  const getStatuses = (record) => {
    const today = new Date();
    const statuses = [];

    if (!record.isActive) statuses.push("غیرفعال");

    if (record.expiryDate) {
      const expiry = new Date(record.expiryDate);
      if (expiry < today) statuses.push("منقضی");
    }

    if (record.physicalQty < record.minQty) statuses.push("کم");

    if (statuses.length === 0) statuses.push("نرمال");

    return statuses;
  };

  const colorMap = {
    کم: "orange",
    منقضی: "red",
    نرمال: "green",
    غیرفعال: "default",
  };

  /* ============================= Filtering ============================= */

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const statusList = getStatuses(item);
      const today = new Date();

      // Tab filter
      let tabMatch = true;
      if (activeTab === "active") tabMatch = item.isActive;
      else if (activeTab === "inactive") tabMatch = !item.isActive;
      else if (activeTab === "lowStock")
        tabMatch = item.physicalQty < item.minQty;
      else if (activeTab === "expired")
        tabMatch = item.expiryDate && new Date(item.expiryDate) < today;
      else if (activeTab === "waste")
        tabMatch =
          !item.isActive ||
          (item.expiryDate && new Date(item.expiryDate) < today);

      return (
        tabMatch &&
        (search === "" ||
          item.name.includes(search) ||
          item.sku.includes(search)) &&
        (category === "all" || item.category === category) &&
        (warehouse === "all" || item.warehouse === warehouse) &&
        (status === "all" || statusList.includes(status))
      );
    });
  }, [data, search, category, warehouse, status, activeTab]);

  /* ============================= Tab Items ============================= */

  const tabItems = [
    { key: "all", label: "همه محصولات" },
    { key: "active", label: "محصولات فعال" },
    { key: "inactive", label: "محصولات غیرفعال" },
    { key: "lowStock", label: "کم موجودی" },
    { key: "expired", label: "منقضی شده" },
    { key: "waste", label: "ضایعات" },
  ];

  /* ============================= KPI ============================= */

  const stats = useMemo(() => {
    let totalValue = 0,
      lowStock = 0,
      expired = 0,
      activeCount = 0;

    filteredData.forEach((item) => {
      totalValue += item.physicalQty * item.unitPrice;
      const s = getStatuses(item);
      if (s.includes("کم")) lowStock++;
      if (s.includes("منقضی")) expired++;
      if (item.isActive) activeCount++;
    });

    return { totalValue, lowStock, expired, activeCount };
  }, [filteredData]);

  /* ============================= Export ============================= */

  const exportExcel = () => {
    const exportData = filteredData.map((item) => ({
      SKU: item.sku,
      نام: item.name,
      دسته: item.category,
      انبار: item.warehouse,
      موجودی: item.physicalQty,
      حداقل: item.minQty,
      قیمت_واحد: item.unitPrice,
      ارزش_کل: item.physicalQty * item.unitPrice,
      وضعیت: getStatuses(item).join(", "),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stock");
    XLSX.writeFile(wb, "stock-report.xlsx");
    message.success("Excel فایل ایجاد شد");
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    const body = filteredData.map((item) => [
      item.sku,
      item.name,
      item.category,
      item.warehouse,
      item.physicalQty,
      item.minQty,
      item.unitPrice,
      item.physicalQty * item.unitPrice,
      getStatuses(item).join(", "),
    ]);

    autoTable(doc, {
      head: [
        [
          "SKU",
          "نام",
          "دسته",
          "انبار",
          "موجودی",
          "حداقل",
          "قیمت",
          "ارزش کل",
          "وضعیت",
        ],
      ],
      body,
    });

    doc.save("stock-report.pdf");
    message.success("PDF فایل ایجاد شد");
  };

  /* ============================= Columns ============================= */

  const columns = [
    { title: "SKU", dataIndex: "sku", align: "center" },
    { title: "نام", dataIndex: "name", align: "center" },
    { title: "دسته", dataIndex: "category", align: "center" },
    { title: "انبار", dataIndex: "warehouse", align: "center" },
    {
      title: "موجودی",
      align: "center",
      render: (_, r) => `${r.physicalQty} ${r.unit}`,
    },
    {
      title: "حداقل",
      align: "center",
      render: (_, r) => `${r.minQty} ${r.unit}`,
    },
    {
      title: "وضعیت",
      align: "center",
      render: (_, r) =>
        getStatuses(r).map((s) => (
          <Tag key={s} color={colorMap[s]}>
            {s}
          </Tag>
        )),
    },
    {
      title: "عملیات",
      align: "center",
      render: (_, r) =>
        console.log(r) || (
          // add product profile link here
          <Button
            type="link"
            onClick={() => {
              console.log("Navigating to product:", r.id);
              router.push(`/stock/product_profile/${r.id}`);
            }}
          >
            مشاهده جزییات
          </Button>
        ),
    },
  ];

  const expandedRowRender = (record) => {
    const fifoBills = applyFIFO(record.bills, record.physicalQty);

    return (
      <Table
        dataSource={fifoBills}
        pagination={false}
        size="small"
        rowKey="billNo"
        columns={[
          { title: "نمبر بل", dataIndex: "billNo", align: "center" },
          { title: "تامین‌کننده", dataIndex: "supplier", align: "center" },
          {
            title: "خرید",
            render: (_, r) => `${r.qty} ${record.unit}`,
            align: "center",
          },
          {
            title: "فروخته",
            render: (_, r) => `${r.soldQty} ${record.unit}`,
            align: "center",
          },
          {
            title: "باقی مانده",
            render: (_, r) => `${r.remainingQty} ${record.unit}`,
            align: "center",
          },
          { title: "قیمت واحد", dataIndex: "unitPrice", align: "center" },
          { title: "مجموع", dataIndex: "total", align: "center" },
          { title: "تاریخ", dataIndex: "date", align: "center" },
        ]}
      />
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="ارزش کل موجودی"
              value={stats.totalValue}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="کمبود موجودی"
              value={stats.lowStock}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="منقضی"
              value={stats.expired}
              prefix={<ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="محصولات فعال"
              value={stats.activeCount}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card
        type="inner"
        title="Stock Management"
        extra={
          <Space wrap>
            <Input
              placeholder="جستجو..."
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              defaultValue="all"
              onChange={setCategory}
              style={{ width: 150 }}
            >
              <Option value="all">همه دسته‌ها</Option>
              <Option value="الکترونیک">الکترونیک</Option>
              <Option value="خوراکی">خوراکی</Option>
            </Select>
            <Select
              defaultValue="all"
              onChange={setWarehouse}
              style={{ width: 150 }}
            >
              <Option value="all">همه انبارها</Option>
              <Option value="انبار مرکزی">انبار مرکزی</Option>
            </Select>
            <Select
              defaultValue="all"
              onChange={setStatus}
              style={{ width: 150 }}
            >
              <Option value="all">همه وضعیت‌ها</Option>
              <Option value="کم">کم</Option>
              <Option value="منقضی">منقضی</Option>
              <Option value="نرمال">نرمال</Option>
              <Option value="غیرفعال">غیرفعال</Option>
            </Select>

            <Button icon={<FileExcelOutlined />} onClick={exportExcel}>
              Excel
            </Button>
            <Button icon={<FilePdfOutlined />} onClick={exportPDF}>
              PDF
            </Button>
          </Space>
        }
      >
        {loading ? (
          <Skeleton />
        ) : (
          <>
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
              style={{ marginBottom: 16 }}
            />

            <Table
              dataSource={filteredData}
              columns={columns}
              rowKey="id"
              bordered
              size="small"
              pagination={{
                pageSize: 5,
                showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20"],
              }}
              expandable={{
                expandedRowRender,
              }}
            />
          </>
        )}
      </Card>
    </div>
  );
};

export default StockDashboard;
