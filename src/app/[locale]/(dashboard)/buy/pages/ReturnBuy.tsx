// @ts-nocheck
"use client";
// @ts-nocheck

import {
  Table,
  Input,
  DatePicker,
  Button,
  Space,
  Row,
  Col,
  Select,
} from "antd";

import useReturnSaleService from "../services/returnBuy/returnBuyservice";
import ReturnSaleDrawer from "../components/returnBuy/returnBuyDrawer";

const { RangePicker } = DatePicker;
const { Option } = Select;

/* ================= PAGE ================= */
export default function SalesReturnPage() {
  /* ================= LOGIC ================= */
  const {
    columns,
    filteredData,
    filters,
    setFilters,
    drawerVisible,
    selectedRecord,
    closeDrawer,
    confirmReturn,
  } = useReturnSaleService();

  /* ================= RENDER ================= */
  return (
    <Space orientation="vertical" size="small" style={{ width: "100%" }}>
      {/* ================= FILTER BAR ================= */}
      <Row gutter={16} className="my-5">
        <Col>
          <Input
            placeholder="Search Invoice / Customer"
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value })
            }
            style={{ width: 220 }}
          />
        </Col>

        <Col>
          <RangePicker
            value={filters.range}
            onChange={(val) =>
              setFilters({ ...filters, range: val || [] })
            }
          />
        </Col>

        <Col>
          <Select
            placeholder="Status"
            allowClear
            style={{ width: 150 }}
            value={filters.status}
            onChange={(val) =>
              setFilters({ ...filters, status: val })
            }
          >
            <Option value={false}>Sold</Option>
            <Option value={true}>Returned</Option>
          </Select>
        </Col>

        <Col>
          <Button
            onClick={() =>
              setFilters({ search: "", range: [], status: undefined })
            }
          >
            Reset
          </Button>
        </Col>
      </Row>

      {/* ================= TABLE ================= */}
      <Table
        size="small"
        className="my-4"
        bordered
        rowKey="key"
        columns={columns}
        dataSource={filteredData}
        pagination={{ pageSize: 10 }}
      />

      {/* ================= RETURN DRAWER ================= */}
      {selectedRecord && (
        <ReturnSaleDrawer
          visible={drawerVisible}
          record={selectedRecord}
          onClose={closeDrawer}
          onReturn={confirmReturn}
        />
      )}
    </Space>
  );
}
