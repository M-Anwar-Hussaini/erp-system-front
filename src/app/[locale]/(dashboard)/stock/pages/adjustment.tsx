// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useMemo } from "react";
import { Table, InputNumber, Select, Button, Card, Typography, Input, Space } from "antd";
import * as XLSX from "xlsx";

const { Option } = Select;
const { Title } = Typography;

const productList = [
  { code: "P001", name: "محصول A", defaultUnit: "عدد", group: "گروه ۱", systemQty: 50, units: ["عدد","بسته"] },
  { code: "P002", name: "محصول B", defaultUnit: "کیلوگرم", group: "گروه ۱", systemQty: 30, units: ["کیلوگرم","گرم"] },
  { code: "P003", name: "محصول C", defaultUnit: "لیتر", group: "گروه ۲", systemQty: 80, units: ["لیتر","میلی لیتر"] },
  { code: "P004", name: "محصول D", defaultUnit: "عدد", group: "گروه ۲", systemQty: 10, units: ["عدد","بسته"] },
  { code: "P005", name: "محصول E", defaultUnit: "کیلوگرم", group: "گروه ۳", systemQty: 25, units: ["کیلوگرم","گرم"] },
];

const groupList = ["گروه ۱", "گروه ۲", "گروه ۳"];

const AdjustmentTable = () => {
  const [dataSource, setDataSource] = useState(
    productList.map((p) => ({
      ...p,
      physicalQty: p.systemQty,
      adjustmentQty: 0,
      reason: "",
      unit: p.defaultUnit,
      isEditing: false,
      tempValues: { physicalQty: p.systemQty, reason: "", unit: p.defaultUnit },
    }))
  );

  const [filters, setFilters] = useState({ product: null, group: null });

  const handleEdit = (key) => {
    setDataSource(
      dataSource.map((item) => (item.code === key ? { ...item, isEditing: true } : item))
    );
  };

  const handleCancel = (key) => {
    setDataSource(
      dataSource.map((item) =>
        item.code === key
          ? {
              ...item,
              isEditing: false,
              tempValues: {
                ...item.tempValues,
                physicalQty: item.physicalQty,
                reason: item.reason,
                unit: item.unit,
              },
            }
          : item
      )
    );
  };

  const handleSave = (key) => {
    setDataSource(
      dataSource.map((item) => {
        if (item.code === key) {
          const newPhysical = Math.max(0, item.tempValues.physicalQty);
          const newAdjustment = newPhysical - item.systemQty;
          return {
            ...item,
            physicalQty: newPhysical,
            adjustmentQty: newAdjustment,
            reason: item.tempValues.reason,
            unit: item.tempValues.unit,
            isEditing: false,
          };
        }
        return item;
      })
    );
  };

  const handleTempChange = (key, field, value) => {
    setDataSource(
      dataSource.map((item) =>
        item.code === key
          ? { ...item, tempValues: { ...item.tempValues, [field]: value } }
          : item
      )
    );
  };

  const filteredData = useMemo(() => {
    return dataSource.filter((item) => {
      return (
        (!filters.product || item.code === filters.product) &&
        (!filters.group || item.group === filters.group)
      );
    });
  }, [dataSource, filters]);

  const columns = [
    { align:"center", title: "کد محصول", dataIndex: "code", key: "code", sorter: (a,b)=>a.code.localeCompare(b.code) },
    { align:"center", title: "محصول", dataIndex: "name", key: "name" },
    { align:"center", title: "گروه", dataIndex: "group", key: "group" },
    { align:"center",
      title: "موجودی سیستم",
      dataIndex: "systemQty",
      key: "systemQty",
    },
    { align:"center",
      title: "موجودی واقعی",
      dataIndex: "physicalQty",
      key: "physicalQty",
      render: (_, record) =>
        record.isEditing ? (
          <InputNumber
            min={0}
            value={record.tempValues.physicalQty}
            onChange={(val) => handleTempChange(record.code, "physicalQty", val)}
          />
        ) : (
          <span>{record.physicalQty}</span>
        ),
    },
    {
      align:"center",
      title: "تعداد اصلاحی",
      dataIndex: "adjustmentQty",
      key: "adjustmentQty",
      render: (_, record) =>
        record.isEditing
          ? <span>{Math.max(0, record.tempValues.physicalQty) - record.systemQty}</span>
          : <span>{record.adjustmentQty}</span>,
    },
    {align:"center",
      title: "واحد",
      dataIndex: "unit",
      key: "unit",
      render: (_, record) =>
        record.isEditing ? (
          <Select
            value={record.tempValues.unit}
            onChange={(val) => handleTempChange(record.code, "unit", val)}
            style={{ width: 120 }}
          >
            {record.units.map((u) => <Option key={u} value={u}>{u}</Option>)}
          </Select>
        ) : (
          <span>{record.unit}</span>
        ),
    },
    {
      align:"center",
      title: "علت",
      dataIndex: "reason",
      key: "reason",
      render: (_, record) =>
        record.isEditing ? (
          <Input
            value={record.tempValues.reason}
            onChange={(e) => handleTempChange(record.code, "reason", e.target.value)}
          />
        ) : (
          <span>{record.reason}</span>
        ),
    },
    {align:"center",
      title: "وضعیت پس از ثبت",
      key: "statusAfter",
      render: (_, record) =>
        record.isEditing
          ? <span>{Math.max(0, record.tempValues.physicalQty)}</span>
          : <span>{record.physicalQty}</span>,
    },
    {align:"center",
      title: "عملیات",
      key: "actions",
      render: (_, record) =>
        record.isEditing ? (
          <Space>
            <Button type="primary" onClick={() => handleSave(record.code)}>ثبت</Button>
            <Button onClick={() => handleCancel(record.code)}>کنسل</Button>
          </Space>
        ) : (
          <Button onClick={() => handleEdit(record.code)}>ویرایش</Button>
        ),
    },
  ];

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData.map(({ tempValues, ...rest }) => rest));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Adjustments");
    XLSX.writeFile(wb, "Adjustments.xlsx");
  };

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Adjustment حرفه‌ای – وضعیت پس از ثبت</Title>

      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Select
            placeholder="فیلتر محصول"
            style={{ width: 150 }}
            onChange={(val) => setFilters({ ...filters, product: val })}
            allowClear
          >
            {productList.map((p) => <Option key={p.code} value={p.code}>{p.name}</Option>)}
          </Select>

          <Select
            placeholder="فیلتر گروه"
            style={{ width: 150 }}
            onChange={(val) => setFilters({ ...filters, group: val })}
            allowClear
          >
            {groupList.map((g) => <Option key={g} value={g}>{g}</Option>)}
          </Select>

          <Button type="primary" onClick={exportToExcel}>خروجی Excel</Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="code"
          pagination={{ pageSize: 10 }}
          bordered
          size="small"
        />
      </Card>
    </div>
  );
};

export default AdjustmentTable;