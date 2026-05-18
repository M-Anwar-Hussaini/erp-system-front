// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useEffect, useRef } from "react";
import { Card, Table, Input, Select, Switch, Button, Space, message, Tooltip } from "antd";
import { InfoCircleOutlined } from '@ant-design/icons';
import Tour from 'antd/es/tour';

export default function UnitsTableMinimal({ initialData, initialConversions, onSave }) {
  const [units, setUnits] = useState([]);
  const [conversions, setConversions] = useState([]);
  const [openTour, setOpenTour] = useState(false);
  const tableRef = useRef();

  const DEFAULT_UNITS = [
    { name: "Piece", type: "count", isBase: true, factor: 1, active: true },
    { name: "g", type: "weight", isBase: true, factor: 1, active: true },
    { name: "cm", type: "length", isBase: true, factor: 1, active: true },
    { name: "L", type: "volume", isBase: true, factor: 1, active: true },
  ];

  useEffect(() => {
    setUnits(initialData?.length ? initialData : DEFAULT_UNITS);
    setConversions(initialConversions?.length ? initialConversions : []);
  }, [initialData, initialConversions]);

  const addUnit = (unit) => {
    setUnits([...units, unit || { name: "", type: "custom", isBase: false, factor: 1, active: true }]);
  };

  const removeUnit = (index) => {
    if (units[index].isBase) {
      message.error("واحد پایه قابل حذف نیست");
      return;
    }
    const list = [...units];
    list.splice(index, 1);
    setUnits(list);
  };

  const toggleBaseUnit = (index) => {
    const type = units[index].type;
    setUnits(units.map((u, i) => ({
      ...u,
      isBase: i === index && u.type === type ? true : u.isBase && u.type !== type ? u.isBase : false,
    })));
  };

  const toggleActive = (index, checked) => {
    const list = [...units];
    list[index].active = checked;
    setUnits(list);
  };

  const updateUnitField = (index, field, value) => {
    const list = [...units];
    list[index][field] = value;
    setUnits(list);
  };

  const columns = [
    {
      title: "نام واحد",
      dataIndex: "name",
      key: "name",
      width: 150,
      render: (text, record, index) => (
        <Input
          value={text}
          disabled={record.isBase}
          onChange={(e) => updateUnitField(index, "name", e.target.value)}
          placeholder="نام واحد"
          style={{ borderRadius: 6 }}
        />
      )
    },
    {
      title: "نوع واحد",
      dataIndex: "type",
      key: "type",
      width: 160,
      render: (text, record, index) => (
        <Select
          value={text}
          style={{ width: "100%", borderRadius: 6 }}
          disabled={record.isBase}
          onChange={(val) => updateUnitField(index, "type", val)}
        >
          <Select.Option value="count">تعداد / Piece</Select.Option>
          <Select.Option value="weight">وزن (g, kg)</Select.Option>
          <Select.Option value="length">طول (cm, m)</Select.Option>
          <Select.Option value="volume">حجم (L, ml)</Select.Option>
          <Select.Option value="custom">سفارشی</Select.Option>
        </Select>
      )
    },
    {
      title: "ضریب نسبت به واحد پایه",
      dataIndex: "factor",
      key: "factor",
      width: 140,
      render: (text, record, index) => (
        <Input
          type="number"
          min={0.0001}
          step={0.0001}
          value={text}
          onChange={(e) => updateUnitField(index, "factor", parseFloat(e.target.value))}
          style={{ borderRadius: 6 }}
        />
      )
    },
    {
      title: "واحد پایه",
      dataIndex: "isBase",
      key: "isBase",
      width: 100,
      render: (text, record, index) => <Switch checked={text} onChange={() => toggleBaseUnit(index)} />
    },
    {
      title: "فعال",
      dataIndex: "active",
      key: "active",
      width: 100,
      render: (text, record, index) => <Switch checked={text} onChange={(val) => toggleActive(index, val)} />
    },
    {
      title: "عملیات",
      key: "action",
      width: 100,
      render: (_, record, index) => (
        <Space>
          {!record.isBase && <Button size="small" danger onClick={() => removeUnit(index)}>حذف</Button>}
        </Space>
      )
    }
  ];

  const tourSteps = [
    { title: "جدول واحدها", description: "جدول شامل تمام واحدهای اندازه‌گیری است.\nمثال: Piece = واحد پایه تعداد", target: () => tableRef.current },
    { title: "ستون نام واحد", description: "نام واحد را وارد کنید.\nمثال: Box", target: () => tableRef.current },
    { title: "ستون نوع واحد", description: "نوع واحد را مشخص کنید.\ncount, weight, length, volume, custom", target: () => tableRef.current },
    { title: "ضریب نسبت به واحد پایه", description: "ضریب را وارد کنید.\nمثال: 1 Box = 10 Piece", target: () => tableRef.current },
    { title: "افزودن واحد جدید", description: "روی دکمه افزودن کلیک کنید.\nمثال عملی: اضافه کردن Box", target: () => document.getElementById("add-unit-button") },
    { title: "تعریف تبدیل بین واحدها", description: "می‌توانید تبدیل‌ها را تعریف کنید.\nمثال: 1 Box = 10 Piece", target: () => document.getElementById("custom-conversion") },
    { title: "ذخیره تغییرات", description: "روی دکمه ذخیره کلیک کنید.", target: () => document.getElementById("save-units-button") }
  ];

  return (
    <Card 
      bordered={false} 
      style={{ borderRadius: 12, padding: 20, minHeight: 500, backgroundColor: "#f9f9f9" }}
      title={
        <span style={{ fontWeight: 600, fontSize: 16 }}>
          واحدهای اندازه‌گیری &nbsp;
          <Tooltip title="راهنما">
            <InfoCircleOutlined style={{ cursor: "pointer", fontSize: 16 }} onClick={() => setOpenTour(true)} />
          </Tooltip>
        </span>
      }
    >
      <div ref={tableRef}>
        <Table
          columns={columns}
          dataSource={units}
          rowKey={(record, idx) => idx}
          pagination={false}
          bordered
          size="middle"
          style={{ backgroundColor: "#fff", borderRadius: 8 }}
          footer={() => (
            <Space>
              <Button type="dashed" onClick={addUnit} id="add-unit-button">افزودن واحد جدید</Button>
              <Button type="primary" id="save-units-button" onClick={() => onSave && onSave(units, conversions)}>ذخیره واحدها</Button>
            </Space>
          )}
        />
      </div>

      <Card type="inner" title="تعریف تبدیل بین واحدها" 
      className="flex flex-col gap-4"
      id="custom-conversion" style={{ marginTop: 20, borderRadius: 8 }}>
        {conversions.map((conv, index) => (
          <Space key={index} style={{ marginBottom: 8 }}>
            <Select
              placeholder="از واحد"
              value={conv.fromUnit}
              style={{ width: 120 }}
              onChange={(value) => {
                const newConv = [...conversions];
                newConv[index].fromUnit = value;
                setConversions(newConv);
              }}
            >
              {units.map((u) => <Select.Option key={u.name} value={u.name}>{u.name} ({u.type})</Select.Option>)}
            </Select>

            <span>=</span>

            <Input
              type="number"
              placeholder="ضریب"
              value={conv.factor}
              style={{ width: 80, borderRadius: 6 }}
              onChange={(e) => {
                const newConv = [...conversions];
                newConv[index].factor = parseFloat(e.target.value);
                setConversions(newConv);
              }}
            />

            <Select
              placeholder="به واحد"
              value={conv.toUnit}
              style={{ width: 120 }}
              onChange={(value) => {
                const newConv = [...conversions];
                newConv[index].toUnit = value;
                setConversions(newConv);
              }}
            >
              {units.map((u) => <Select.Option key={u.name} value={u.name}>{u.name} ({u.type})</Select.Option>)}
            </Select>

            <Button size="small" danger onClick={() => {
              const newConv = [...conversions];
              newConv.splice(index, 1);
              setConversions(newConv);
            }}>حذف</Button>
          </Space>
        ))}
        <Button style={{marginLeft:10}} type="dashed" onClick={() => setConversions([...conversions, { fromUnit: "", toUnit: "", factor: 1 }])}>
          افزودن تبدیل جدید
        </Button>
      </Card>

      <Tour
        open={openTour}
        onClose={() => setOpenTour(false)}
        steps={tourSteps}
      />
    </Card>
  );
}