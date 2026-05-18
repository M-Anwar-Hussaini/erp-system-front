// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useRef, useState } from "react";
import { Card, Collapse, Input, Select, InputNumber, Switch, Button, Space, DatePicker, message, Row, Col, Typography, Divider, Popconfirm } from "antd";
import { PlusOutlined } from '@ant-design/icons';

const { Panel } = Collapse;
const { Text } = Typography;
const FIELD_WIDTH = "100%";

export default function InitialStockAdvanced({ groupsList = [], warehousesList = [], onSave }) {
  const [stockItems, setStockItems] = useState([]);
  const [warehouse, setWarehouse] = useState(null);
  const [groups, setGroups] = useState(groupsList);
  const [barcodeCounter, setBarcodeCounter] = useState(1000);

  const groupInputRef = useRef(null);
  const [groupName, setGroupName] = useState('');

  const addRow = () => {
    setStockItems(prev => [
      ...prev,
      {
        productName: "",
        description: "",
        isActive: true,
        hasExpiry: false,
        expiryDate: null,
        expiryAlertDays: 0,
        minAlertQty: 0,
        group: null,
        purchaseUnit: "Piece",
        salesUnit: "Piece",
        stockUnit: "Piece",
        reportUnit: "Piece",
        quantity: 0,
        price: 0,
        purchasePrice: 0,
        barcode: barcodeCounter,
        barcodeAuto: true,
      }
    ]);
    setBarcodeCounter(prev => prev + 1);
  };

  const removeRow = (index) => setStockItems(prev => prev.filter((_, i) => i !== index));

  const updateField = (index, field, value) => {
    setStockItems(prev => {
      const list = [...prev];
      list[index][field] = value;
      if (field === "barcodeAuto" && value) {
        list[index].barcode = barcodeCounter;
        setBarcodeCounter(prev => prev + 1);
      }
      return list;
    });
  };

  const addGroup = (name, indexItem) => {
    if (!name || groups.includes(name)) return;
    setGroups([...groups, name]);
    updateField(indexItem, "group", name);
  };

  const handleSave = () => {
    if (!warehouse) { message.error("ابتدا یک انبار انتخاب کنید."); return; }
    for (let i = 0; i < stockItems.length; i++) {
      const row = stockItems[i];
      if (!row.productName) { message.error(`نام محصول در ردیف ${i + 1} الزامی است.`); return; }
      if (row.hasExpiry && !row.expiryDate) { message.error(`تاریخ انقضا در ردیف ${i + 1} الزامی است.`); return; }
    }
    onSave && onSave({ warehouse, stockItems });
    message.success("موجودی اولیه با موفقیت ثبت شد.");
  };

  return (
  <Card className="rounded-xl p-4 ">

  {/* انتخاب انبار */}
  <div className="flex flex-col mb-6 w-full max-w-md">
    <Text strong className="mb-1">انتخاب انبار:</Text>
    <Select
      value={warehouse}
      className="w-full"
      placeholder="انتخاب انبار"
      onChange={setWarehouse}
    >
      {(warehousesList || []).map(w => <Select.Option key={w.id} value={w.id}>{w.name}</Select.Option>)}
    </Select>
  </div>

  <Collapse accordion>
    {stockItems.map((item, index) => (
     <Panel
  key={index}
  header={`${item.productName || "محصول جدید"} (${item.barcode})`}
  extra={
    <Popconfirm
      title={`آیا می‌خواهید محصول را ${item.isActive ? "غیرفعال" : "فعال"} کنید؟`}
      onConfirm={() => {
        updateField(index, "isActive", !item.isActive);
        message.success(`محصول ${item.isActive ? "غیرفعال" : "فعال"} شد.`);
      }}
      okText="بله"
      cancelText="خیر"
    >
      <Switch
        size="small"
        checked={item.isActive}
        checkedChildren="فعال"
        unCheckedChildren="غیرفعال"
        style={{ width: 60 }}  // طول کوتاه‌تر برای UI جمع و جور
      />
    </Popconfirm>
        }
      >
        <div className="flex flex-col gap-4">

          {/* اطلاعات پایه */}
          <div className="flex flex-wrap gap-4 p-4 border border-gray-200 rounded-md">
            <div className="flex-1 min-w-[200px] flex flex-col">
              <Text strong className="mb-1">نام محصول:</Text>
              <Input placeholder="نام محصول" value={item.productName} onChange={(e) => updateField(index, "productName", e.target.value)} />
            </div>
            <div className="flex-1 min-w-[200px] flex flex-col">
              <Text strong className="mb-1">توضیحات محصول:</Text>
              <Input placeholder="توضیحات" value={item.description} onChange={(e) => updateField(index, "description", e.target.value)} />
            </div>
            <div className="flex-1 min-w-[200px] flex flex-col">
              <Text strong className="mb-1">گروه محصول:</Text>
              <Select
                value={item.group}
                placeholder="انتخاب گروه"
                onChange={(val) => updateField(index, "group", val)}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <Divider className="my-2"/>
                    <div className="flex gap-2 px-2 pb-1">
                      <Input
                        placeholder="افزودن گروه جدید"
                        ref={groupInputRef}
                        value={groupName}
                        onChange={e => setGroupName(e.target.value)}
                        onKeyDown={e => e.stopPropagation()}
                      />
                      <Button
                        type="text"
                        icon={<PlusOutlined />}
                        onClick={() => {
                          if (groupName.trim() !== "") {
                            addGroup(groupName.trim(), index);
                            setGroupName('');
                            setTimeout(() => groupInputRef.current?.focus(), 0);
                          }
                        }}
                      >Add</Button>
                    </div>
                  </>
                )}
              >
                {groups.map(g => <Select.Option key={g} value={g}>{g}</Select.Option>)}
              </Select>
            </div>
          </div>

          {/* واحدها */}
          <div className="flex flex-wrap gap-4 p-4 border border-gray-200 rounded-md">
            {["واحد خرید", "واحد فروش", "واحد انبار", "واحد گزارش"].map((label, i) => (
              <div key={i} className="flex-1 min-w-[150px] flex flex-col">
                <Text className="mb-1">{label}:</Text>
                <Select
                  value={
                    label === "واحد خرید" ? item.purchaseUnit :
                    label === "واحد فروش" ? item.salesUnit :
                    label === "واحد انبار" ? item.stockUnit : item.reportUnit
                  }
                  onChange={v => {
                    if(label === "واحد خرید") updateField(index, "purchaseUnit", v);
                    else if(label === "واحد فروش") updateField(index, "salesUnit", v);
                    else if(label === "واحد انبار") updateField(index, "stockUnit", v);
                    else updateField(index, "reportUnit", v);
                  }}
                />
              </div>
            ))}
          </div>

          {/* قیمت‌ها */}
          <div className="flex flex-wrap gap-4 p-4 border border-gray-200 rounded-md">
            <div className="flex-1 w-full  flex flex-col">
              <Text className="mb-1">قیمت خرید (واحد خرید):</Text>
              <InputNumber style={{width:"100%"}} min={0} value={item.purchasePrice} onChange={v => updateField(index,"purchasePrice",v)} className="w-full" formatter={val => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
            </div>
            <div className="flex-1  flex flex-col">
              <Text className="mb-1">قیمت فروش (واحد فروش):</Text>
              <InputNumber min={0} style={{width:"100%"}} value={item.price} onChange={v => updateField(index,"price",v)} className="w-full" formatter={val => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
            </div>
          </div>

          {/* مقدار، هشدار و بارکد */}
          <div className="flex flex-wrap gap-4 p-4 border border-gray-200 rounded-md">
            <div className="flex-1 min-w-[150px] flex flex-col">
              <Text className="mb-1">مقدار موجودی:</Text>
              <InputNumber style={{width:"100%"}} min={0} value={item.quantity} onChange={(v)=>updateField(index,"quantity",v)} className="w-full" />
            </div>
            <div className="flex-1 min-w-[150px] flex flex-col">
              <Text className="mb-1">حداقل هشدار موجودی:</Text>
              <InputNumber style={{width:"100%"}} min={0} value={item.minAlertQty} onChange={(v)=>updateField(index,"minAlertQty",v)} className="w-full" />
            </div>
            <div className="flex-1 min-w-[150px] flex flex-col">
              <Text className="mb-1">بارکد:</Text>
              <InputNumber style={{width:"100%"}} min={0} value={item.barcode} onChange={(v)=>updateField(index,"barcode",v)} disabled={item.barcodeAuto} className="w-full" />
              <div className="flex items-center mt-1 gap-2">
                <Text>اتوماتیک:</Text>
                <Switch size="small" checked={item.barcodeAuto} onChange={v=>updateField(index,"barcodeAuto",v)} />
              </div>
            </div>
          </div>

          {/* تاریخ انقضا */}
          <div className="flex flex-wrap gap-4 p-4 border border-gray-200 rounded-md">
            <div className="flex items-center min-w-[150px] gap-2">
              <Text>دارای تاریخ انقضا:</Text>
              <Switch size="small" checked={item.hasExpiry} onChange={(v)=>updateField(index,"hasExpiry",v)} />
            </div>
            {item.hasExpiry && (
              <>
                <div className="flex-1 min-w-[150px] flex flex-col">
                  <Text className="mb-1">تاریخ انقضا:</Text>
                  <DatePicker value={item.expiryDate} onChange={(d)=>updateField(index,"expiryDate",d)} className="w-full" />
                </div>
                <div className="flex-1 min-w-[150px] flex flex-col">
                  <Text className="mb-1">هشدار قبل از انقضا (روز):</Text>
                  <InputNumber style={{width:"100%"}} min={0} value={item.expiryAlertDays} onChange={(v)=>updateField(index,"expiryAlertDays",v)} className="w-full" />
                </div>
              </>
            )}
          </div>

        </div>
      </Panel>
    ))}
  </Collapse>

  <div className="flex gap-4 mt-6">
    <Button type="dashed" onClick={addRow}>افزودن محصول جدید</Button>
    <Button type="primary" onClick={handleSave}>ذخیره موجودی</Button>
  </div>
</Card>
  );
}