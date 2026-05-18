// @ts-nocheck
  "use client";

  import { useState, useMemo, useEffect } from "react";
  import {
    Table,
    Input,
    DatePicker,
    Button,
    Space,
    Typography,
    Select,
    Card,
    Row,
    Col,
    Statistic,
    Spin,
    Empty,
  } from "antd";
  import dayjs from "dayjs";
  import isBetween from "dayjs/plugin/isBetween";
  import dynamic from "next/dynamic";
  dayjs.extend(isBetween);
  const statuses = ["Paid", "Unpaid"];
  const products = ["Laptop", "Phone", "Tablet", "Monitor", "Mouse"];
  const categories = ["Electronics", "Accessories"];
  const sellers = ["User1", "User2", "User3"];
  import EditModal from "../components/ReportBuy/EditModal"
  const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });
  const { RangePicker } = DatePicker;
  const { Option } = Select;
  const DATA = [
    {
      key: "1",
      invoice: "INV-1001",
      customer: "Ali",
      seller: "User1",
      status: "Paid",
      date: "2026-01-10",
      total: 500,
      items: [
        { key: "1-1", product: "Laptop", quantity: 1, costPrice: 300, sellPrice: 400, profit: 100, total: 400 },
        { key: "1-2", product: "Mouse", quantity: 2, costPrice: 50, sellPrice: 50, profit: 0, total: 100 },
      ],
    },
    {
      key: "2",
      invoice: "INV-1002",
      customer: "Sara",
      seller: "User2",
      status: "Unpaid",
      date: "2026-01-12",
      total: 750,
      items: [
        { key: "2-1", product: "Phone", quantity: 3, costPrice: 200, sellPrice: 250, profit: 150, total: 750 },
      ],
    },
    {
      key: "3",
      invoice: "INV-1003",
      customer: "Reza",
      seller: "User1",
      status: "Paid",
      date: "2026-02-01",
      total: 300,
      items: [
        { key: "3-1", product: "Tablet", quantity: 1, costPrice: 200, sellPrice: 300, profit: 100, total: 300 },
      ],
    },
    {
      key: "4",
      invoice: "INV-1004",
      customer: "Mina",
      seller: "User3",
      status: "Unpaid",
      date: "2026-02-03",
      total: 450,
      items: [
        { key: "4-1", product: "Monitor", quantity: 2, costPrice: 150, sellPrice: 225, profit: 150, total: 450 },
      ],
    },
  ];




  /* ================= PAGE ================= */
  export default function SalesReportPage() {
    const [data, setData] = useState(DATA);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
      range: [],
      status: undefined,
      product: undefined,
      sellPrice: undefined,
      seller: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
    const [loadingStatistic, setLoadingStatistic] = useState(true);

    const [drawerVisible, setDrawerVisible] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    /* ================= FILTER DATA ================= */
    const filteredData = useMemo(() => {
      let result = [...DATA];

      const { range, status, product, sellPrice, seller, minPrice, maxPrice } =
        filters;

      if (range && range.length === 2) {
        result = result.filter((d) =>
          dayjs(d.date).isBetween(range[0], range[1], "day", "[]")
        );
      }
      if (status) result = result.filter((d) => d.status === status);
      if (product) 
    result = result.filter((d) => d.items.some((item) => item.product === product));

  if (sellPrice) 
    result = result.filter((d) => d.items.some((item) => item.sellPrice === sellPrice));

      if (seller) result = result.filter((d) => d.seller === seller);
      if (minPrice !== undefined)
        result = result.filter((d) => d.total >= minPrice);
      if (maxPrice !== undefined)
        result = result.filter((d) => d.total <= maxPrice);

      return result;
    }, [filters]);

    /* ================= SUMMARY ================= */
    const summary = useMemo(() => {
      const total = filteredData.reduce((s, i) => s + i.total, 0);
      const paid = filteredData
        .filter((i) => i.status === "Paid")
        .reduce((s, i) => s + i.total, 0);
      const unpaid = filteredData
        .filter((i) => i.status === "Unpaid")
        .reduce((s, i) => s + i.total, 0);
      const today = filteredData
        .filter((i) => dayjs(i.date).isSame(dayjs(), "day"))
        .reduce((s, i) => s + i.total, 0);

      const amounts = filteredData.map((i) => i.total);

      return {
        count: filteredData.length,
        total,
        avg: filteredData.length ? Math.round(total / filteredData.length) : 0,
        paid,
        unpaid,
        max: amounts.length ? Math.max(...amounts) : 0,
        min: amounts.length ? Math.min(...amounts) : 0,
        today,
      };
    }, [filteredData]);

    /* ================= EXPORT ================= */
  const exportExcel = async () => {
    const XLSX = await import("xlsx");
    const wb = XLSX.utils.book_new();

    // 1. اضافه کردن summary
  const summarySheet = XLSX.utils.json_to_sheet([
    { Title: "Invoices", Value: summary.count },
    { Title: "Total Sales", Value: summary.total },
    { Title: "Average Sale", Value: summary.avg },
    { Title: "Today Sales", Value: summary.today },
    { Title: "Paid Sales", Value: summary.paid },
    { Title: "Unpaid Sales", Value: summary.unpaid },
    { Title: "Max Sale", Value: summary.max },
    { Title: "Min Sale", Value: summary.min },
  ]);



    XLSX.utils.book_append_sheet(wb, summarySheet, "Summary");

    // 2. اضافه کردن جدول فروش
    XLSX.utils.book_append_sheet(wb, ws, "Sales");

    XLSX.writeFile(wb, "sales-report.xlsx");
  };

  //  export PDF ========================================================
  const drawStatisticsCards = (doc, summary, startY = 15) => {
    const cards = [
      { title: "Invoices", value: summary.count },
      { title: "Total Sales", value: summary.total },
      { title: "Average Sale", value: summary.avg },
      { title: "Today Sales", value: summary.today },
      { title: "Paid Sales", value: summary.paid },
      { title: "Unpaid Sales", value: summary.unpaid },
      { title: "Max Sale", value: summary.max },
      { title: "Min Sale", value: summary.min },
    ];

    const cardWidth = 43;
    const cardHeight = 25;
    const gap = 4;
    const cardsPerRow = 4;

    cards.forEach((card, index) => {
      const col = index % cardsPerRow;
      const row = Math.floor(index / cardsPerRow);

      const x = 10 + col * (cardWidth + gap);
      const y = startY + row * (cardHeight + gap);

      // border
      doc.roundedRect(x, y, cardWidth, cardHeight, 0, 1);

      // title
      doc.setFontSize(9);
      doc.text(card.title, x + 3, y + 7);

      // value
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(String(card.value), x + 3, y + 17);

      doc.setFont("helvetica", "normal");
    });

    return startY + Math.ceil(cards.length / cardsPerRow) * (cardHeight + gap);
  };


  const exportPDF = async () => {
    const jsPDF = (await import("jspdf")).default;
    const autoTable = (await import("jspdf-autotable")).default;
    const ApexCharts = (await import("apexcharts")).default;

    const doc = new jsPDF();

    // ✅ کارت‌ها
    const afterCardsY = drawStatisticsCards(doc, summary, 15);

    // جدول
    autoTable(doc, {
      startY: afterCardsY + 10,
      head: [["Invoice", "Customer", "Product", "Total", "Status", "Date"]],
      body: filteredData.map((d) => [
    d.invoice,
    d.customer,
    d.items.map(item => item.product).join(", "), 
    d.total,
    d.status,
    d.date,
  ])

    });

    // چارت
    const chart = await ApexCharts.exec("salesChart", "dataURI");

    doc.addImage(
      chart.imgURI,
      "PNG",
      15,
      doc.lastAutoTable.finalY + 10,
      180,
      80
    );

    doc.save("sales-report.pdf");
  };



    /* ================= TABLE ================= */
  const columns = [
    { title: "Invoice", dataIndex: "invoice", align: "center" },
    { title: "Customer", dataIndex: "customer", align: "center" },
    { title: "Seller", dataIndex: "seller", align: "center" },
    { title: "Status", dataIndex: "status", align: "center" },
    { title: "Total", dataIndex: "total", align: "center" },
    { title: "Date", dataIndex: "date", align: "center" },
    {
      title: "Actions",
      align: "center",
      render: (_, record) => (
        <Space>
          <Button type="primary" onClick={() => handleEdit(record)}>Edit</Button>
          <Button danger onClick={() => handleCancelSale(record)}>Cancel</Button>
        </Space>
      ),
    },
  ];





  // ================== action functions (edit and cancel)

  const handleEdit = (record) => {
    setDrawerVisible(true);
    setSelectedRecord(record)
  };

  const handleCancelSale = (record) => {
  // handle cancel sale 

  };




  // ================== expanded table
  const expandedRowRender = (record) => {
    const itemColumns = [
      { title: "Product", dataIndex: "product", align: "center" },
      { title: "Qty", dataIndex: "quantity", align: "center" },
      { title: "Cost Price", dataIndex: "costPrice", align: "center" },
      { title: "Sell Price", dataIndex: "sellPrice", align: "center" },
      { title: "Profit", dataIndex: "profit", align: "center" },
      { title: "Total", dataIndex: "total", align: "center" },
    ];

    return <Table size="small" columns={itemColumns} dataSource={record.items} pagination={false} />;
  };





    /* ================= CHART ================= */
  const chartData = useMemo(() => {
    const twoMonthsAgo = dayjs().subtract(2, "month");
    const recentData = filteredData
      .filter(d => dayjs(d.date).isAfter(twoMonthsAgo))
      .sort((a, b) => dayjs(a.date) - dayjs(b.date)); // مرتب‌سازی بر اساس تاریخ

    return {
      options: {
        chart: { toolbar: { show: true }, id: "salesChart" }, // حتما id اضافه شود
        xaxis: { categories: recentData.map(d => dayjs(d.date).format("YYYY-MM-DD")) },
      },
      series: [{ name: "Sales", data: recentData.map(d => d.total) }],
    };
  }, [filteredData]);


    useEffect(() => {
      const timer = setTimeout(() => setLoadingStatistic(false), 1000);
      return () => clearTimeout(timer);
    }, []);

    /* ================= RENDER ================= */
    return (
      <Space orientation="vertical" size="large" style={{ width: "100%" }}>
        {/* STATISTICS */}
        <Row gutter={[16, 16]} justify="center">
          {[
            { title: "Invoices", value: summary.count },
            { title: "Total Sales", value: summary.total },
            { title: "Average Sale", value: summary.avg },
            { title: "Today Sales", value: summary.today },
            { title: "Paid Sales", value: summary.paid },
            { title: "Unpaid Sales", value: summary.unpaid },
            { title: "Max Sale", value: summary.max },
            { title: "Min Sale", value: summary.min },
          ].map((stat, idx) => (
            <Col xs={24} sm={12} md={6} key={idx}>
              <Card>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  loading={loadingStatistic}
                  style={{ textAlign: "center" }}
                />
              </Card>
            </Col>
          ))}
        </Row>

        {/* FILTER BAR */}
        <div className="flex justify-around my-4"> 
          <Row gutter={[16, 16]}>
            <Col>
              <RangePicker
                value={filters.range}
                onChange={(val) => setFilters({ ...filters, range: val })}
              />
            </Col>

            <Col>
              <Select
                placeholder="Status"
                allowClear
                value={filters.status}
                onChange={(val) => setFilters({ ...filters, status: val })}
                style={{ width: 120 }}
              >
                {statuses.map((s) => (
                  <Option key={s} value={s}>
                    {s}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col>
              <Select
                placeholder="Product"
                allowClear
                value={filters.product}
                onChange={(val) => setFilters({ ...filters, product: val })}
                style={{ width: 120 }}
              >
                {products.map((p) => (
                  <Option key={p} value={p}>
                    {p}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col>
              <Select
                placeholder="sellPrice"
                allowClear
                value={filters.sellPrice}
                onChange={(val) => setFilters({ ...filters, sellPrice: val })}
                style={{ width: 120 }}
              >
                {categories.map((c) => (
                  <Option key={c} value={c}>
                    {c}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col>
              <Select
                placeholder="Seller"
                allowClear
                value={filters.seller}
                onChange={(val) => setFilters({ ...filters, seller: val })}
                style={{ width: 120 }}
              >
                {sellers.map((s) => (
                  <Option key={s} value={s}>
                    {s}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col>
              <Input
                placeholder="Min Price"
                type="number"
                value={filters.minPrice}
                onChange={(e) =>
                  setFilters({ ...filters, minPrice: e.target.valueAsNumber })
                }
                style={{ width: 100 }}
              />
            </Col>

            <Col>
              <Input
                placeholder="Max Price"
                type="number"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters({ ...filters, maxPrice: e.target.valueAsNumber })
                }
                style={{ width: 100 }}
              />
            </Col>

            <Col>
              <Button onClick={() => setFilters({
                range: [],
                status: undefined,
                product: undefined,
                sellPrice: undefined,
                seller: undefined,
                minPrice: undefined,
                maxPrice: undefined
              })}>
                Reset
              </Button>
            </Col>

            <Col>
              <Button type="primary" onClick={exportExcel}>
                Excel
              </Button>
            </Col>

            <Col>
              <Button danger onClick={exportPDF}>
                PDF
              </Button>
            </Col>
          </Row>
        </div>

        {/* TABLE */}
        
          {loading ? (
            <Spin />
          ) : filteredData.length ? (
          <Table
    size="small"
    bordered
    columns={columns}
    dataSource={filteredData}
    pagination={{ pageSize: 10 }}
    expandable={{ expandedRowRender }}
  />

          ) : (
            <Empty />
          )}
      

        {/* CHART */}
      
          <Chart
          
            options={{ ...chartData.options, chart: { id: "salesChart" } }}
            series={chartData.series}
            type="area"
            height={400}
          />


{selectedRecord && (
  <EditModal
    record={selectedRecord}
    visible={drawerVisible}
    onClose={() => setDrawerVisible(false)}
  />
)}




      </Space>
    );
  }
