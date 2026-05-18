// @ts-nocheck
"use client";
// @ts-nocheck

import { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Input,
  Select,
  DatePicker,
  Row,
  Col,
  Card,
  Statistic,
} from "antd";

import usePreSalePage, {
  STATUS,
  PRODUCTS,
  SELLERS,
} from "../services/PreSalePageServices";

const { RangePicker } = DatePicker;
const { Option } = Select;

export default function PreSalesPage() {
  /* ================= STATE ================= */
  const [rejectItem, setRejectItem] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const [filters, setFilters] = useState({
    status: undefined,
    product: undefined,
    seller: undefined,
    range: [],
  });

  /* ================= LOGIC (HOOK) ================= */
const {
  PreSaleCount,
  columns = [],
  summary = { total: 0, pending: 0, approved: 0, rejected: 0 },
  exportExcel = () => {},
  exportPDF = () => {},
  reject = () => {},
  filteredData = [],
} = usePreSalePage(
  filters,
  rejectItem,
  setRejectItem,
  setRejectReason
);


  /* ================= RENDER ================= */
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      {/* ================= SUMMARY ================= */}
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="Total" value={summary.total} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Pending" value={summary.pending} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Approved" value={summary.approved} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Rejected" value={summary.rejected} />
          </Card>
        </Col>
      </Row>

      {/* ================= FILTERS ================= */}
      <Row justify="space-between" align="middle">
        <Space>
          <Select
            placeholder="Status"
            allowClear
            style={{ width: 140 }}
            onChange={(v) => setFilters({ ...filters, status: v })}
          >
            {Object.values(STATUS).map((s) => (
              <Option key={s} value={s}>
                {s}
              </Option>
            ))}
          </Select>

          <Select
            placeholder="Product"
            allowClear
            style={{ width: 140 }}
            onChange={(v) => setFilters({ ...filters, product: v })}
          >
            {PRODUCTS.map((p) => (
              <Option key={p} value={p}>
                {p}
              </Option>
            ))}
          </Select>

          <Select
            placeholder="Seller"
            allowClear
            style={{ width: 140 }}
            onChange={(v) => setFilters({ ...filters, seller: v })}
          >
            {SELLERS.map((s) => (
              <Option key={s} value={s}>
                {s}
              </Option>
            ))}
          </Select>

          <RangePicker
            onChange={(v) => setFilters({ ...filters, range: v })}
          />

          <Button
            onClick={() =>
              setFilters({
                status: undefined,
                product: undefined,
                seller: undefined,
                range: [],
              })
            }
          >
            Reset
          </Button>
        </Space>

        <Space>
          <Button type="primary" onClick={exportExcel}>
            Export Excel
          </Button>
          <Button danger onClick={exportPDF}>
            Export PDF
          </Button>
        </Space>
      </Row>

      {/* ================= TABLE ================= */}
      <Table
        bordered
        size="small"
        rowKey="key"
        columns={columns}
        dataSource={filteredData}
        pagination={{ pageSize: 10 }}
        expandable={{
          expandedRowRender: (record) => (
            <Table
              size="small"
              pagination={false}
              rowKey="key"
              dataSource={record.items}
              columns={[
                { title: "Product", dataIndex: "product", align: "center" },
                { title: "Quantity", dataIndex: "quantity", align: "center" },
                { title: "Stock", dataIndex: "stock", align: "center" },
                { title: "Sell Price", dataIndex: "sellPrice", align: "center" },
                { title: "Total", dataIndex: "total", align: "center" },
              ]}
            />
          ),
        }}
      />

      {/* ================= REJECT MODAL ================= */}
      <Modal
        title="Reject Pre-Sale"
        open={!!rejectItem}
        onOk={reject}
        onCancel={() => setRejectItem(null)}
        okButtonProps={{ danger: true }}
      >
        <Input.TextArea
          rows={3}
          placeholder="Reject reason..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>
    </Space>
  );
}
