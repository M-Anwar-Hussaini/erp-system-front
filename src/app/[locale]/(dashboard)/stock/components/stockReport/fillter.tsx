// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import { Input, Select, Button, DatePicker, InputNumber, Collapse, Space, message } from 'antd';
import { SearchOutlined, FilterOutlined, ReloadOutlined, CheckOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const { RangePicker } = DatePicker;
const { Panel } = Collapse;

const InventoryFilterTailwind = ({ inventoryData, onFilterChange }) => {
  // پایه
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(null);
  const [status, setStatus] = useState(null);

  // پیشرفته
  const [stockStatus, setStockStatus] = useState(null);
  const [expiryRange, setExpiryRange] = useState(null);
  const [transactionRange, setTransactionRange] = useState(null);
  const [warehouse, setWarehouse] = useState(null);
  const [brand, setBrand] = useState(null);
  const [valueRange, setValueRange] = useState([null, null]);
  const [nearExpiryDays, setNearExpiryDays] = useState(30);

  const [showAdvanced, setShowAdvanced] = useState(false);

  const filteredData = useMemo(() => {
    if (!inventoryData) return [];
    return inventoryData.filter((item) => {
      if (search && !item.name.toLowerCase().includes(search.toLowerCase()) && !item.sku.toLowerCase().includes(search.toLowerCase())) return false;
      if (category && item.category !== category) return false;
      if (status && item.status !== status) return false;
      if (stockStatus === 'zero' && item.stock !== 0) return false;
      if (stockStatus === 'available' && item.stock === 0) return false;
      if (warehouse && item.warehouse !== warehouse) return false;
      if (brand && item.brand !== brand) return false;
      if (valueRange[0] !== null && item.value < valueRange[0]) return false;
      if (valueRange[1] !== null && item.value > valueRange[1]) return false;
      return true;
    });
  }, [inventoryData, search, category, status, stockStatus, warehouse, brand, valueRange]);

  const handleApply = () => {
    if (onFilterChange) onFilterChange(filteredData);
  };

  const handleReset = () => {
    setSearch('');
    setCategory(null);
    setStatus(null);
    setStockStatus(null);
    setExpiryRange(null);
    setTransactionRange(null);
    setWarehouse(null);
    setBrand(null);
    setValueRange([null, null]);
    setNearExpiryDays(30);
    if (onFilterChange) onFilterChange(inventoryData || []);
  };

  const exportExcel = () => {
    if (!filteredData.length) return message.warning('No data to export!');
    const ws = XLSX.utils.json_to_sheet(filteredData.map(item => ({
      SKU: item.sku,
      Name: item.name,
      Category: item.category,
      Status: item.status,
      Stock: item.stock,
      Warehouse: item.warehouse,
      Brand: item.brand,
      Value: item.value,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, 'inventory.xlsx');
    message.success('Excel exported successfully!');
  };

  const exportPDF = () => {
    if (!filteredData.length) return message.warning('No data to export!');
    const doc = new jsPDF();
    const tableColumn = ['SKU', 'Name', 'Category', 'Status', 'Stock', 'Warehouse', 'Brand', 'Value'];
    const tableRows = filteredData.map(item => [
      item.sku, item.name, item.category, item.status, item.stock, item.warehouse, item.brand, item.value,
    ]);
    doc.autoTable({ head: [tableColumn], body: tableRows });
    doc.save('inventory.pdf');
    message.success('PDF exported successfully!');
  };

  return (
    <div className="space-y-4">
      {/* فیلترهای پایه */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <Input
          placeholder="Search SKU / Name"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          className="h-9 text-sm w-48"
          />
        <div className='flex gap-4'>

        <Select
          placeholder="Category"
          allowClear
          value={category}
          onChange={setCategory}
          className="h-9 text-sm w-40"
        >
          <Select.Option value="Dairy">Dairy</Select.Option>
          <Select.Option value="Bakery">Bakery</Select.Option>
          <Select.Option value="Beverages">Beverages</Select.Option>
          <Select.Option value="Mobile">Mobile</Select.Option>
          <Select.Option value="Electronics">Electronics</Select.Option>
        </Select>
        <Select
          placeholder="Status"
          allowClear
          value={status}
          onChange={setStatus}
          className="h-9 text-sm w-32"
        />
        <Button onClick={() => setShowAdvanced(!showAdvanced)} icon={<FilterOutlined />} className="h-9 text-sm">{showAdvanced ? 'Hide Advanced' : 'Advanced Filters'}</Button>
          <Button type="default" icon={<ReloadOutlined />} className="h-9 text-sm" onClick={handleReset}>Reset</Button>
          <Button type="primary" icon={<CheckOutlined />} className="h-9 text-sm" onClick={handleApply}>Apply</Button>
          </div>
        <Space>
        
          <Button onClick={exportExcel} className="h-9 text-sm">Export Excel</Button>
          <Button onClick={exportPDF} className="h-9 text-sm">Export PDF</Button>
        </Space>
      </div>

      {/* فیلترهای پیشرفته */}
      {showAdvanced && (
        <Collapse activeKey={['1']} bordered={false}>
          <Panel header="Advanced Filters" key="1">
            <div className="flex flex-wrap gap-2">
              <Select placeholder="Stock Status" allowClear value={stockStatus} onChange={setStockStatus} className="h-9 text-sm w-36">
                <Select.Option value="zero">Zero Stock</Select.Option>
                <Select.Option value="available">Has Stock</Select.Option>
              </Select>
              <RangePicker className="h-9 text-sm w-44" value={expiryRange} onChange={setExpiryRange} placeholder={['Expiry From', 'Expiry To']} />
              <RangePicker className="h-9 text-sm w-44" value={transactionRange} onChange={setTransactionRange} placeholder={['Transaction From', 'Transaction To']} />
              <Select placeholder="Warehouse" allowClear value={warehouse} onChange={setWarehouse} className="h-9 text-sm w-36">
                <Select.Option value="Main">Main</Select.Option>
                <Select.Option value="Secondary">Secondary</Select.Option>
              </Select>
              <Select placeholder="Brand" allowClear value={brand} onChange={setBrand} className="h-9 text-sm w-36">
                <Select.Option value="Brand A">Brand A</Select.Option>
                <Select.Option value="Brand B">Brand B</Select.Option>
                <Select.Option value="Brand C">Brand C</Select.Option>
              </Select>
              <InputNumber placeholder="Min Value" value={valueRange[0]} onChange={(val) => setValueRange([val, valueRange[1]])} className="h-9 text-sm w-24" />
              <InputNumber placeholder="Max Value" value={valueRange[1]} onChange={(val) => setValueRange([valueRange[0], val])} className="h-9 text-sm w-24" />
              <InputNumber placeholder="Near Expiry Days" min={1} value={nearExpiryDays} onChange={setNearExpiryDays} className="h-9 text-sm w-32" />
            </div>
          </Panel>
        </Collapse>
      )}
    </div>
  );
};

export default InventoryFilterTailwind;