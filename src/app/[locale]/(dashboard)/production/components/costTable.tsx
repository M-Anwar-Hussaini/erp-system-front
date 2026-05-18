// @ts-nocheck
/** 
 * @description this component created for show production cost table in production page
 * 
 * 
 * 
 */


"use client";

import React, { useMemo, useState } from "react";
import {
  Table,
  Typography,
  ConfigProvider,
  theme as antdTheme,
  DatePicker,
  Select,
  Pagination,
  Button,
  Row,
  Col,
  Card,
  Divider,
} from "antd";
import dayjs from "dayjs";
import { useAppTranslations } from '@/hooks/use-app-translations';
import TotalCostService from "../services/costTable.services";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { defaultAlgorithm, darkAlgorithm } = antdTheme;

/**
 * ProductionDetailTable component displays a table of production costs with filtering and pagination.
 * 
 */
export default function ProductionDetailTable() {

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { darkmode, t } = useAppTranslations();
  const {
    productOptions,
    filteredData,
    paginatedData,
    totals,
    columns,
    calculateTotalCost,
  } = TotalCostService({
    selectedProduct,
    dateRange,
    searchText,
    currentPage,
    pageSize,
    t,
  });
  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: "#2563eb", borderRadius: 12 },
      }}
    >
      <div className="p-4 min-h-screen">
        <Title level={4} className="text-center mb-6">
          {t.reportTitle}
        </Title>

        {/* Filters */}
        <Row gutter={[12, 12]} className="mb-6">
          <Col xs={24} md={8}>
            <Select
              showSearch
              allowClear
              placeholder={t.selectProduct}
              onSearch={setSearchText}
              onChange={(val) => {
                setSelectedProduct(val);
                setCurrentPage(1);
              }}
              className="w-full"
            >
              {productOptions.map((p) => (
                <Option key={p} value={p}>
                  {p}
                </Option>
              ))}
            </Select>
          </Col>

          <Col xs={24} md={10}>
            <RangePicker
              className="w-full"
              onChange={(val) => {
                setDateRange(val);
                setCurrentPage(1);
              }}
            />
          </Col>

          <Col xs={24} md={6}>
            <Button type="primary" block>
              {t.Print}
            </Button>
          </Col>
        </Row>

        {/* Desktop Table */}
        <div className="hidden md:block">
          <Table
            size="small"
            columns={columns}
            dataSource={paginatedData}
            rowKey={(r) => `${r.product}-${r.date}`}
            bordered
            pagination={false}
            footer={() => (
              <Table
                size="small"
                columns={columns.map((col) => ({
                  key: col.dataIndex || "total",
                  ...col,
                  render: () => {
                    if (col.dataIndex === "productionTime")
                      return totals.productionTime;
                    if (col.dataIndex === "rawMaterialUsed")
                      return totals.rawMaterialUsed;
                    if (col.dataIndex === "materialCost")
                      return `$${totals.materialCost}`;
                    if (col.dataIndex === "laborCost")
                      return `$${totals.laborCost}`;
                    if (col.dataIndex === undefined)
                      return `$${totals.totalCost}`;
                    return "";
                  },
                }))}
                dataSource={[{ id: "footer-row" }]}
                pagination={false}
                showHeader={false}
                rowKey="id"
              />
            )}
          />
        </div>

        {/* Mobile Card */}
        <div className=" md:hidden flex flex-col gap-4">
          {paginatedData.map((item) => (
            <Card
              key={`${item.product}-${item.date}`}
              variant
              style={{ borderRadius: 12 }}
            >
              <div className="flex justify-between mb-2">
                <Text strong>{item.product}</Text>
                <Text type="secondary">{item.date}</Text>
              </div>
              <Divider />
              <div className="grid grid-cols-2 gap-y-2 gap-x-2 text-sm">
                <Text type="secondary">{t.productionTime}</Text>
                <Text className="text-right">{item.productionTime}</Text>

                <Text type="secondary">{t.rawMaterial}</Text>
                <Text className="text-right">{item.rawMaterialUsed}</Text>

                <Text type="secondary">{t.materialCost}</Text>
                <Text className="text-right">${item.materialCost}</Text>

                <Text type="secondary">{t.Produced_Qua}</Text>
                <Text className="text-right">${item.laborCost}</Text>

                <Text type="secondary">{t.totalCost}</Text>
                <Text className="text-right text-blue-600">
                  ${calculateTotalCost(item)}
                </Text>
              </div>
            </Card>
          ))}

          {/* Footer Totals for Mobile */}
          <Card variant style={{ borderRadius: 12 }}>
            <Text strong className="block mb-2">
              Totals (Current Page):
            </Text>
            <div className="grid grid-cols-2 gap-y-2 gap-x-2 text-sm">
              <Text type="secondary">{t.productionTime}</Text>
              <Text className="text-right">{totals.productionTime}</Text>

              <Text type="secondary">{t.rawMaterial}</Text>
              <Text className="text-right">{totals.rawMaterialUsed}</Text>

              <Text type="secondary">{t.materialCost}</Text>
              <Text className="text-right">${totals.materialCost}</Text>

              <Text type="secondary">{t.Produced_Qua}</Text>
              <Text className="text-right">${totals.laborCost}</Text>

              <Text type="secondary">{t.totalCost}</Text>
              <Text className="text-right text-blue-600">
                ${totals.totalCost}
              </Text>
            </div>
          </Card>
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-6">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredData.length}
            showSizeChanger
            onChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
          />
        </div>
      </div>
    </ConfigProvider>
  );
}
