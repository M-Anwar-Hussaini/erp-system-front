// @ts-nocheck
// CurrencyList.jsx
// Component for displaying list of currencies with toggle for active/inactive

import React from "react";
import { List, Switch, Typography, Space, Tooltip, Avatar } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import ReactCountryFlag from "react-country-flag";

const { Text } = Typography;

const CurrencyList = ({
  currencies,
  allCurrencies,
  onToggle,
  baseCurrency,
}) => {
  // Active currencies: those in currencies object
  const activeCurrencies = allCurrencies.filter((c) =>
    Object.keys(currencies).includes(c.code),
  );
  // Inactive currencies: others
  const inactiveCurrencies = allCurrencies.filter(
    (c) => !Object.keys(currencies).includes(c.code),
  );

  const renderItem = (item, isActive) => (
    <List.Item
      actions={[
        <Switch
          checked={isActive}
          onChange={(checked) => onToggle(item.code, checked)}
          disabled={item.code === baseCurrency} // Cannot deactivate base currency
        />,
      ]}
    >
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
          </Space>
        }
        description={
          <Space direction="vertical" size={0}>
            <Text>{item.country}</Text>
            {isActive && (
              <Text type="secondary">نرخ: {currencies[item.code] || 1}</Text>
            )}
          </Space>
        }
      />
      <Tooltip title="برای فعال/غیرفعال کردن ارز استفاده کنید">
        <InfoCircleOutlined style={{ color: "#1890ff" }} />
      </Tooltip>
    </List.Item>
  );

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Text strong>ارزهای فعال</Text>
        <List
          dataSource={activeCurrencies}
          renderItem={(item) => renderItem(item, true)}
        />
      </div>
      <div>
        <Text strong>ارزهای غیرفعال</Text>
        <List
          dataSource={inactiveCurrencies}
          renderItem={(item) => renderItem(item, false)}
        />
      </div>
    </div>
  );
};

export default CurrencyList;
