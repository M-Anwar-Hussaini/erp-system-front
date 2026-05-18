// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect } from "react";
import {
  Card,
  Select,
  DatePicker,
  Input,
  InputNumber,
  Divider,
  Space,
  Button,
  Popover,
} from "antd";
import dayjs from "dayjs";
import {
  FileExcelOutlined,
  FileWordOutlined,
  RestFilled,
  RestOutlined,
  RestTwoTone,
  UploadOutlined,
} from "@ant-design/icons";

const { Option } = Select;
const { RangePicker } = DatePicker;

export default function ExpenseFilterPanel({ onFilterChange }) {
  const [groups, setGroups] = useState([]);
  const [types, setTypes] = useState([]);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [dateRange, setDateRange] = useState([]);
  const [minAmount, setMinAmount] = useState(null);
  const [maxAmount, setMaxAmount] = useState(null);
  const [searchText, setSearchText] = useState("");

  // =========================
  // MOCK DATA
  // =========================
  useEffect(() => {
    setGroups([
      "معاش کارمندان",
      "کرایه دفتر",
      "برق",
      "تبلیغات",
      "حمل و نقل",
      "سایر",
    ]);
    setTypes(["نقدی", "کارت بانکی", "خرج شعبه"]);
  }, []);

  // =========================
  // HANDLE CHANGE
  // =========================
  const handleFilterChange = () => {
    const filters = {
      group: selectedGroup,
      type: selectedType,
      dateFrom: dateRange[0]
        ? dayjs(dateRange[0]).startOf("day").toISOString()
        : null,
      dateTo: dateRange[1]
        ? dayjs(dateRange[1]).endOf("day").toISOString()
        : null,
      minAmount,
      maxAmount,
      searchText: searchText.trim() || null,
    };

    if (onFilterChange) onFilterChange(filters);
  };

  const handleReset = () => {
    setSelectedGroup(null);
    setSelectedType(null);
    setDateRange([]);
    setMinAmount(null);
    setMaxAmount(null);
    setSearchText("");
    if (onFilterChange) onFilterChange({});
  };

  return (
    <div className="flex justify-between w-full mb-7 pt-3 border-t border-gray-200">
      <Space wrap size="small">
        {/* گروه مصرف */}
        <Select
          showSearch
          allowClear
          style={{ minWidth: 130 }}
          placeholder="انتخاب گروه"
          searchPlaceholder="جستجو گروه"
          optionFilterProp="children"
          value={selectedGroup}
          filterOption={(input, option) =>
            (option?.children || "")
              .toString()
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          onChange={(val) => setSelectedGroup(val)}
        >
          {groups.map((g) => (
            <Option key={g} value={g}>
              {g}
            </Option>
          ))}
        </Select>

        {/* محدوده تاریخ */}
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates)}
          style={{ minWidth: 100 }}
        />

        {/* مقدار مصرف حداقل */}
        <InputNumber
          placeholder="مقدار حداقل"
          min={0}
          value={minAmount}
          onChange={(val) => setMinAmount(val)}
          style={{ width: 100 }}
        />

        {/* مقدار مصرف حداکثر */}
        <InputNumber
          placeholder="مقدار حداکثر"
          min={0}
          value={maxAmount}
          onChange={(val) => setMaxAmount(val)}
          style={{ width: 100 }}
        />

        {/* جستجو متن */}
        <Input
          placeholder="جستجو در توضیحات"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ minWidth: 250 }}
        />

        {/* دکمه‌ها */}
        <Button type="primary" onClick={handleFilterChange}>
          اعمال فیلتر
        </Button>

        <Popover title="پاک کردن فیلتر" trigger="hover">
          <Button onClick={handleReset} icon={<RestOutlined />}></Button>
        </Popover>
      </Space>

      <div className="flex gap-4 align-middle justify-between ">
        <Popover title="گزارش  گیری به اساس اکسل" trigger="hover">
          <Button type="dashed" icon={<FileExcelOutlined />}>
            {" "}
            Excel
          </Button>
        </Popover>

        <Popover title="گزارش  گیری به اساس ورد" trigger="hover">
          <Button type="dashed" icon={<FileWordOutlined />}>
            {" "}
            word
          </Button>
        </Popover>
      </div>
    </div>
  );
}
