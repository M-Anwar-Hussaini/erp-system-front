// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useEffect } from "react";
import {
  Popover,
  InputNumber,
  Space,
  Divider,
  Typography,
  Button,
  theme,
  Tooltip,
  Card,
  Modal,
  List,
} from "antd";
import { MdOutlineCurrencyExchange } from "react-icons/md";
import { SaveOutlined, SettingOutlined } from "@ant-design/icons";
import CurrencySettings from "@/app/[locale]/(dashboard)/setting/currency_settings/page";

const { Text, Title } = Typography;

export default function CurrencyDropdown() {
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { token } = theme.useToken();

  const [rates, setRates] = useState([
    {
      code: "USD",
      name: "دلار آمریکا",
      country: "ایالات متحده",
      countryCode: "US",
      is_Base: true,
      is_Active: true,
      rate: 1,
    },
  ]);

  const [baseCurrency, setBaseCurrency] = useState(
    rates.find((r) => r.is_Base === true)?.code || rates[0]?.code || "",
  );

  // Update base currency and ensure `rates` includes the new base with value 1
  const handleChangeBase = (code) => {
    setRates((prev) => {
      const arr = Array.isArray(prev) ? prev.slice() : [];
      const has = arr.some((r) => r.code === code);
      const newArr = arr.map((r) => ({ ...r, is_Base: r.code === code }));
      if (!has) {
        const meta = {
          code,
          name: code,
          country: "",
          countryCode: "",
          is_Base: true,
          is_Active: true,
          rate: 1,
        };
        newArr.unshift(meta);
      }
      return newArr;
    });
    setBaseCurrency(code);
  };

  const handleSave = () => {
    setOpen(false);
  };

  const currencySetting = () => {
    setOpen(false);
    setModalOpen(true);
  };

  const content = (
    <div
      style={{
        background: token.colorBgElevated,
        color: token.colorText,
        padding: 16,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Title level={5} style={{ margin: 0, color: token.colorPrimary }}>
          تنظیم نرخ ارز
        </Title>
        <Text type="secondary" style={{ fontSize: 12 }}>
          ({baseCurrency}) نرخ پایه بر اساس محاسبه می‌شود
        </Text>
      </div>

      {/* Body */}
      <Space
        direction="vertical"
        size={8}
        style={{ width: "100%" }}
        className="max-h-100 overflow-auto"
      >
        {rates.map((currency) => {
          const isBase = currency.is_Base === true;

          return (
            <div
              key={currency.code}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 8,
                borderRadius: "10px",
                background: isBase
                  ? token.colorBgContainerDisabled
                  : token.colorBgLayout,
                border: `1px solid ${token.colorBorder}`,
                transition: "all 0.3s ease",
              }}
            >
              {/* Currency Info */}
              <div>
                <Text strong style={{ fontSize: 14 }}>
                  {currency.code} - {currency.name}
                </Text>
                {isBase && (
                  <div>
                    <Text type="secondary" style={{ fontSize: 10 }}>
                      ارز پایه
                    </Text>
                  </div>
                )}
              </div>

              {/* Rate Input */}
              <InputNumber
                disabled={isBase}
                value={currency.rate}
                step={0.05}
                precision={4}
                min={0}
                style={{
                  width: 120,
                  borderRadius: "10px",
                }}
                onChange={(val) =>
                  setRates((prev) =>
                    Array.isArray(prev)
                      ? prev.map((r) =>
                          r.code === currency.code ? { ...r, rate: val } : r,
                        )
                      : prev,
                  )
                }
              />
            </div>
          );
        })}
      </Space>

      <Divider style={{ margin: "10px 0" }} />

      {/* Footer */}
      <Space direction="vertical" size={8} style={{ width: "100%" }}>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          block
          size="medium"
          onClick={handleSave}
          style={{
            borderRadius: "10px",
          }}
        >
          ذخیره تغییرات
        </Button>

        <Button
          icon={<SettingOutlined />}
          block
          size="medium"
          onClick={() => currencySetting()}
          style={{
            borderRadius: "10px",
          }}
        >
          تنظیمات پیشرفته
        </Button>
      </Space>
    </div>
  );

  return (
    <>
      <Popover
        content={content}
        trigger="click"
        open={open}
        onOpenChange={setOpen}
        placement="bottomRight"
        overlayStyle={{
          borderRadius: token.borderRadiusLG,
        }}
      >
        <Tooltip placement="bottom" title="تغییر نرخ ارز">
          <div
            style={{
              cursor: "pointer",
            }}
          >
            <MdOutlineCurrencyExchange className="text-[21px] mt-3 " />
          </div>
        </Tooltip>
      </Popover>

      <Modal
        title="تنظیمات پیشرفته ارز"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={1000}
        destroyOnClose
      >
        <CurrencySettings
          baseCurrency={
            rates.find((r) => r.is_Base === true)?.code ||
            (rates[0] && rates[0].code)
          }
          change_base_currency={handleChangeBase}
          onRatesChange={setRates}
          currencies={rates}
        />
      </Modal>
    </>
  );
}
