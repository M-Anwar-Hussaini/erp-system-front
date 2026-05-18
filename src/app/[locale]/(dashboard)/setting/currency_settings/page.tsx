// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState, useEffect } from "react";
import {
  Table,
  Switch,
  Radio,
  Button,
  Card,
  Typography,
  Space,
  message,
  Tabs,
  Tag,
  InputNumber,
  Modal,
  Form,
  Divider,
  Input,
  List,
  Avatar,
  Spin,
  Alert,
  Tooltip,
} from "antd";
import {
  EditOutlined,
  HistoryOutlined,
  SaveOutlined,
  PlusOutlined,
  SearchOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import allCurrencies from "../services/allcurrencies";
import ReactCountryFlag from "react-country-flag";
import {
  fetchCurrencyHistory,
  updateCurrencyStatus,
  updateBaseCurrency,
} from "./services/currencyService";

const { Text, Title } = Typography;
const { TabPane } = Tabs;

const CurrencySettingsPage = ({
  onRatesChange,
  change_base_currency,
  baseCurrency,
  currencies,
}) => {


  // Normalize incoming `currencies` prop (supports array-shaped rates)
  // `ratesArray` will be an array of objects: { code, name?, country?, countryCode?, is_Base?, is_Active?, rate }
  const ratesArray = Array.isArray(currencies)
    ? currencies
    : Object.keys(currencies || {}).map((code) => ({
        code,
        rate: currencies[code],
        is_Active: true,
        is_Base: baseCurrency === code,
      }));
  // console.log(' OnRatesChage:', onRatesChange);
  // State for history
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  // State for inactive search and pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [inactivePage, setInactivePage] = useState(1);





  

  // Function to handle toggle active/inactive (works with array-shaped rates)
  const handleToggle = async (code, isActive) => {
    try {
      const newRates = ratesArray.map((r) => (r.code === code ? { ...r, is_Active: isActive } : r));
      onRatesChange(newRates);
      await updateCurrencyStatus(code, isActive);
      message.success(`ارز ${code} ${isActive ? "فعال" : "غیرفعال"} شد`);
    } catch (error) {
      message.error("خطا در بروزرسانی وضعیت ارز");
    }
  };

  // Activate a currency from the inactive list (used by "Add" button)
  const handleActivateCurrency = async (code) => {
    try {
      const meta = allCurrencies.find((c) => c.code === code) || { code };
      const newRates = [
        ...ratesArray,
        {
          code: meta.code,
          name: meta.name || "",
          country: meta.country || "",
          countryCode: meta.countryCode || "",
          is_Base: false,
          is_Active: true,
          rate: 1,
        },
      ];
      onRatesChange(newRates);
      await updateCurrencyStatus(code, true);
      message.success(`ارز ${code} فعال شد`);
    } catch (err) {
      message.error("خطا در فعال‌سازی ارز");
    }
  };

  // Change base currency (only one base allowed)
  const handleSetBaseCurrency = async (code) => {
    if (code === baseCurrency) return;
    try {
      setHistoryError(null);
      const newRates = ratesArray.map((r) => ({ ...r, is_Base: r.code === code }));
      onRatesChange(newRates);
      await updateBaseCurrency(code);
      if (typeof change_base_currency === "function") change_base_currency(code);
      message.success(`ارز پایه به ${code} تغییر یافت`);
    } catch (err) {
      message.error("خطا در تغییر ارز پایه");
    }
  };

  // Active currencies and inactive computed from ratesArray
  const activeCurrencies = ratesArray
    .filter((r) => r.is_Active !== false)
    .map((r) => ({ ...(allCurrencies.find((a) => a.code === r.code) || {}), ...r }));

  const inactiveCurrencies = allCurrencies.filter((c) => !ratesArray.some((r) => r.code === c.code));

  // Filtered inactive based on search term
  const filteredInactive = inactiveCurrencies.filter((c) => {
    if (!searchTerm) return true;
    const q = searchTerm.trim().toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });

  // Render currency item
  const renderCurrencyItem = (item, isActive) => {
    const actions = [];
    if (isActive) {
      actions.push(
        <Space>
          <Switch
            checked={isActive}
            onChange={(checked) => handleToggle(item.code, checked)}
            disabled={item.code === baseCurrency} // Cannot deactivate base currency
          />
          <Radio
            checked={item.code === baseCurrency}
            onChange={() => handleSetBaseCurrency(item.code)}
            style={{ marginLeft: 8 }}
          >
            پایه
          </Radio>
        </Space>
      );
    } else {
      actions.push(
        <Button type="primary" size="small" onClick={() => handleActivateCurrency(item.code)}>
          افزودن
        </Button>
      );
    }

    return (
      <List.Item actions={actions}>
        <List.Item.Meta
          avatar={
            <Avatar size="small">
              <ReactCountryFlag
                countryCode={item.countryCode}
                svg
                style={{ width: "20px", height: "15px" }}
              />
            </Avatar>
          }
          title={
            <Space>
              <Text strong>{item.code}</Text>
              <Text type="secondary">({item.name})</Text>
              {item.code === baseCurrency && <Tag color="blue">ارز پایه</Tag>}
            </Space>
          }
          description={
            <Space direction="vertical" size={0}>
              <Text>{item.country}</Text>
              {isActive && (
                <Text type="secondary">نرخ: {item.rate}</Text>
              )}
            </Space>
          }
        />
        <Tooltip title={isActive ? "برای فعال/غیرفعال کردن ارز استفاده کنید" : "اضافه کردن ارز به لیست فعال"}>
          <InfoCircleOutlined style={{ color: "#1890ff" }} />
        </Tooltip>
      </List.Item>
    );
  };

  // Load history on tab change (with retry helper)
  const loadHistory = async () => {
    setHistoryError(null);
    setHistoryLoading(true);
    try {
      const data = await fetchCurrencyHistory();
      setHistory(data || []);
    } catch (err) {
      setHistoryError(err.message || "خطا در دریافت داده‌ها");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleTabChange = (key) => {
    if (key === "3" && history.length === 0 && !historyLoading) {
      loadHistory();
    }
  };

  // Ensure there is at least one base currency
  useEffect(() => {
    if (!baseCurrency && activeCurrencies.length > 0) {
      // Set first active as base (best-effort)
      const first = activeCurrencies[0].code;
      (async () => {
        try {
          await updateBaseCurrency(first);
          if (typeof change_base_currency === "function") change_base_currency(first);
        } catch (err) {
          console.warn('Could not auto-set base currency', err);
        }
      })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="currency-settings p-5 mx-auto max-w-4xl">
      <Title level={3} className="text-center mb-6">
        تنظیمات ارز
      </Title>
      <Tabs
        defaultActiveKey="1"
        onChange={handleTabChange}
        className="bg-white p-4 rounded-lg shadow-sm"
      >
        <TabPane tab="ارزهای فعال" key="1">
          <Card title="ارزهای فعال" bordered={false}>
            <List
              dataSource={activeCurrencies}
              renderItem={(item) => renderCurrencyItem(item, true)}
            />
          </Card>
        </TabPane>
        <TabPane tab="ارزهای غیرفعال" key="2">
          <Card title="ارزهای غیرفعال" bordered={false}>
            <div style={{ marginBottom: 12 }}>
              <Input.Search
                placeholder="کد/نام/کشور را جستجو کنید"
                allowClear
                enterButton={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setInactivePage(1);
                }}
              />
            </div>
            <List
              dataSource={filteredInactive}
              renderItem={(item) => renderCurrencyItem(item, false)}
              pagination={{
                pageSize: 10,
                current: inactivePage,
                onChange: (page) => setInactivePage(page),
              }}
            />
          </Card>
        </TabPane>
        <TabPane tab="تاریخچه نرخ‌ها" key="3">
          <Card title="تاریخچه نرخ ارزها" bordered={false}>
            {historyLoading ? (
              <Spin size="large" />
            ) : historyError ? (
              <div>
                <Alert
                  message="خطا در بارگذاری تاریخچه"
                  description={historyError}
                  type="error"
                />
                <div style={{ marginTop: 12 }}>
                  <Button onClick={loadHistory} type="primary">
                    تلاش مجدد
                  </Button>
                </div>
              </div>
            ) : (
              <Table
                dataSource={history}
                columns={[
                  {
                    title: "کد ارز",
                    dataIndex: "code",
                    key: "code",
                  },
                  {
                    title: "نام ارز",
                    dataIndex: "name",
                    key: "name",
                  },
                  {
                    title: "نرخ قبلی",
                    dataIndex: "oldRate",
                    key: "oldRate",
                  },
                  {
                    title: "نرخ جدید",
                    dataIndex: "newRate",
                    key: "newRate",
                  },
                  {
                    title: "تاریخ تغییر",
                    dataIndex: "date",
                    key: "date",
                    render: (date) => new Date(date).toLocaleString("fa-IR"),
                  },
                ]}
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default CurrencySettingsPage;
