// @ts-nocheck
// ================================ imports ============================
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Modal,
  Input,
  List,
  Tag,
  Dropdown,
  Spin,
  Empty,
  Avatar,
  Space,
} from "antd";
import {
  SearchOutlined,
  UserOutlined,
  ShopOutlined,
  TeamOutlined,
  AppstoreOutlined,
  ApartmentOutlined,
  BranchesOutlined,
  UsergroupAddOutlined,
} from "@ant-design/icons";
import { useHotkeys } from "react-hotkeys-hook";
import Fuse from "fuse.js";
// ========================== end of imports ===========================

// ============================ mock data ==============================
const MOCK_DATA = [
  {
    id: "c1",
    type: "Customer",
    title: "علی احمدی",
    subtitle: "کد: 1001",
    icon: <UserOutlined />,
  },
  {
    id: "c2",
    type: "Customer",
    title: "زهرا حسینی",
    subtitle: "کد: 1002",
    icon: <UserOutlined />,
  },
  {
    id: "s1",
    type: "Supplier",
    title: "شرکت پارس",
    subtitle: "کد: S-01",
    icon: <ShopOutlined />,
  },
  {
    id: "e1",
    type: "Employee",
    title: "مهدی رضایی",
    subtitle: "حسابدار",
    icon: <TeamOutlined />,
  },
  {
    id: "p1",
    type: "Product",
    title: "کابل شبکه CAT6",
    subtitle: "انبار: اصلی",
    icon: <AppstoreOutlined />,
  },
  {
    id: "sh1",
    type: "Shareholder",
    title: "سارا محمدی",
    subtitle: "سهامدار عمده",
    icon: <UsergroupAddOutlined />,
  },
  {
    id: "ma1",
    type: "MainAgency",
    title: "نمایندگی مرکزی کابل",
    subtitle: "کد: MA-01",
    icon: <ApartmentOutlined />,
  },
  {
    id: "sa1",
    type: "SubAgency",
    title: "نمایندگی فرعی هرات",
    subtitle: "کد: SA-02",
    icon: <BranchesOutlined />,
  },
];
// ========================== end of mock data =========================

// ============================ entity config ==========================
const ENTITY_TYPES = [
  { key: "All", label: "همه", icon: <SearchOutlined /> },
  { key: "Customer", label: "مشتری", icon: <UserOutlined /> },
  { key: "Supplier", label: "تأمین‌کننده", icon: <ShopOutlined /> },
  { key: "Employee", label: "کارمند", icon: <TeamOutlined /> },
  { key: "Product", label: "محصول", icon: <AppstoreOutlined /> },
  { key: "Shareholder", label: "سهامدار", icon: <UsergroupAddOutlined /> },
  { key: "MainAgency", label: "نمایندگی اصلی", icon: <ApartmentOutlined /> },
  { key: "SubAgency", label: "نمایندگی فرعی", icon: <BranchesOutlined /> },
];
// ========================== end of entity config =====================

// ============================ highlight util =========================
function highlightMatch(text, matches) {
  if (!matches || matches.length === 0) return text;
  let result = [];
  let lastIndex = 0;
  matches.forEach((m, idx) => {
    if (m[0] > lastIndex) result.push(text.slice(lastIndex, m[0]));
    result.push(
      <mark key={idx} className="bg-yellow-200 px-0.5 rounded">
        {text.slice(m[0], m[1] + 1)}
      </mark>,
    );
    lastIndex = m[1] + 1;
  });
  if (lastIndex < text.length) result.push(text.slice(lastIndex));
  return result;
}
// ========================== end of highlight util ====================

// ============================ main component =========================
export default function GlobalSearchPalette() {
  const router = useRouter(); // Next.js router for navigation
  // =================== state ===================
  const [open, setOpen] = useState(false); // Modal open/close
  const [search, setSearch] = useState(""); // Search input value
  const [entity, setEntity] = useState("All"); // Selected entity type
  const [loading, setLoading] = useState(false); // Loading state
  const [activeIdx, setActiveIdx] = useState(0); // Keyboard navigation
  const inputRef = useRef(null); // For auto-focus

  // =================== keyboard shortcuts ===================
  useHotkeys(
    "ctrl+k",
    (e) => {
      e.preventDefault();
      setOpen((v) => !v);
    },
    { enableOnTags: ["INPUT", "TEXTAREA", "SELECT"] },
  );
  useHotkeys("esc", () => setOpen(false), { enabled: open });
  useHotkeys("up", () => setActiveIdx((idx) => Math.max(0, idx - 1)), {
    enabled: open,
  });
  useHotkeys(
    "down",
    () => setActiveIdx((idx) => Math.min(filteredResults.length - 1, idx + 1)),
    { enabled: open },
  );
  useHotkeys(
    "tab",
    (e) => {
      e.preventDefault();
      inputRef.current && inputRef.current.focus();
    },
    { enabled: open },
  );
  useHotkeys(
    "enter",
    () => {
      if (!open || filteredResults.length === 0) return;
      handleSelect(filteredResults[activeIdx]);
    },
    { enabled: open },
  );

  // =================== debounce search ===================
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  // =================== filter data ===================
  const filteredData = useMemo(() => {
    if (entity === "All") return MOCK_DATA;
    return MOCK_DATA.filter((item) => item.type === entity);
  }, [entity]);

  // =================== fuse.js setup ===================
  const fuse = useMemo(
    () =>
      new Fuse(filteredData, {
        keys: ["title", "subtitle"],
        threshold: 0.3,
        includeMatches: true,
        minMatchCharLength: 2,
      }),
    [filteredData],
  );

  // =================== search results ===================
  const filteredResults = useMemo(() => {
    if (!debouncedSearch)
      return filteredData.map((item) => ({ item, matches: null }));
    const fuseResults = fuse.search(debouncedSearch);
    return fuseResults.map((res) => ({
      item: res.item,
      matches: {
        title: res.matches?.find((m) => m.key === "title")?.indices,
        subtitle: res.matches?.find((m) => m.key === "subtitle")?.indices,
      },
    }));
  }, [debouncedSearch, fuse, filteredData]);

  // =================== loading simulation ===================
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 200);
    return () => clearTimeout(t);
  }, [open, debouncedSearch, entity]);

  // =================== focus input on open ===================
  useEffect(() => {
    if (open)
      setTimeout(() => inputRef.current && inputRef.current.focus(), 100);
    else setSearch("");
  }, [open]);

  // =================== reset activeIdx on search/entity change ===================
  useEffect(() => {
    setActiveIdx(0);
  }, [debouncedSearch, entity, open]);

  // =================== handle select ===================
  function handleSelect(result) {
    setOpen(false);
    // Custom navigation for Shareholder
    if (result.type === "Shareholder") {
      router.push(`/shareholders/pages/shareholder_profile/${result.id}`);
    } else {
      // Default: /[type]/[id]
      const typePath = (result.type || "").toLowerCase();
      router.push(`/${typePath}/${result.id}`);
    }
  }

  // =================== entity dropdown menu ===================
  const entityMenu = (
    <Dropdown
      menu={{
        items: ENTITY_TYPES.map((e) => ({
          key: e.key,
          label: (
            <Space>
              {e.icon}
              {e.label}
            </Space>
          ),
        })),
        selectable: true,
        selectedKeys: [entity],
        onClick: ({ key }) => setEntity(key),
      }}
      trigger={["click"]}
      placement="bottomLeft"
    >
      <Tag color="blue" className="cursor-pointer select-none">
        <Space>
          {ENTITY_TYPES.find((e) => e.key === entity)?.icon}
          {ENTITY_TYPES.find((e) => e.key === entity)?.label}
        </Space>
      </Tag>
    </Dropdown>
  );

  // =================== render result item ===================
  function renderItem({ item, matches }, idx) {
    return (
      <List.Item
        key={item.id}
        className={`px-2 py-1 rounded cursor-pointer transition ${activeIdx === idx ? "bg-blue-50" : ""}`}
        onClick={() => handleSelect(item)}
        onMouseEnter={() => setActiveIdx(idx)}
        style={{ direction: "rtl" }}
      >
        <List.Item.Meta
          avatar={<Avatar icon={item.icon} />}
          title={
            <span>
              {highlightMatch(item.title, matches?.title)}
              <Tag color="geekblue" className="mx-2">
                {ENTITY_TYPES.find((e) => e.key === item.type)?.label}
              </Tag>
            </span>
          }
          description={highlightMatch(item.subtitle, matches?.subtitle)}
        />
      </List.Item>
    );
  }

  // =================== main render ===================
  return (
    <>
      {/* Trigger button (optional, can be hidden) */}
      {/* Minimal trigger button */}
      <button
        aria-label="باز کردن جستجوی سریع"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 h-10 min-w-60 px-5 py-0  border-b border-gray-300 focus:ring-2 focus:ring-blue-400 transition-all duration-150 w-full max-w-xs text-gray-700"
        style={{ margin: "0 8px" }}
      >
        <SearchOutlined className="text-blue-500" />
        <span className="text-[12px] font-normal flex-1 text-right ">
          جستجو (Ctrl + K)
        </span>
      </button>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={520}
        centered
        closeIcon={false}
        bodyStyle={{ padding: 0, borderRadius: 8, overflow: "hidden" }}
        maskStyle={{ background: "rgba(0,0,0,0.15)" }}
        destroyOnClose
        className="!p-0"
      >
        <div
          className="p-4  rounded  flex flex-col gap-2"
          style={{ minHeight: 420 }}
        >
          {/* Header: Search input + entity filter */}
          <div className="flex items-center gap-2">
            {entityMenu}
            <Input
              ref={inputRef}
              placeholder="جستجو..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onPressEnter={() =>
                filteredResults[activeIdx] &&
                handleSelect(filteredResults[activeIdx].item)
              }
              allowClear
              className="flex-1"
              style={{ fontSize: 16 }}
              autoFocus
            />
          </div>
          {/* Results */}
          <div className="flex-1 overflow-y-auto mt-2">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Spin size="large" />
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="flex items-center justify-center h-40">
                <Empty description="نتیجه‌ای یافت نشد" />
              </div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={filteredResults}
                size="small"
                renderItem={renderItem}
                className="w-full "
                style={{ maxHeight: 320, overflowY: "auto" }}
              />
            )}
          </div>
          {/* Footer: Keyboard hints */}
          <div className="flex items-center justify-between text-xs text-gray-400 mt-2">
            <div>
              <kbd className="ml-2 px-1 py-0.5  rounded border">Enter</kbd>
              انتخاب
            </div>
            <div>
              <kbd className="px-1 py-0.5  rounded border">Esc</kbd>
              خروج
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
// ============================ end of component =======================

/*
UI/UX Notes:
- Modal opens with Ctrl+K, closes with Esc or click outside
- Input auto-focuses, supports debounce
- Entity filter via dropdown
- Fuzzy search with highlight
- Keyboard navigation: ↑/↓/Enter/Esc/Tab
- Responsive, clean Ant Design UI
- Mock data, ready for API integration
- All logic and UI in one file, easy to refactor
*/
