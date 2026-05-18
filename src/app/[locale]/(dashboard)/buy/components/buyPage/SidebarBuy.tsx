// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect } from "react";
import QRCode from "react-qr-code";
import dayjs from "dayjs";
import {
  Button,
  Input,
  DatePicker,
  Select,
  Collapse,
  Row,
  Col,
  Divider,
  Typography,
  notification,
  ConfigProvider,
  theme,
  InputNumber,
  Popconfirm,
} from "antd";
import {
  ShoppingCartOutlined,
  PrinterOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";
import SidebarSalesService from "../../services/buyPage/sibeBarBuy";
import faToEn from "@/services/helper";

const { TextArea } = Input;
const { Option } = Select;
const { Text, Title } = Typography;

export default function SidebarSales({
  totalPurchase,
  selectedcustomer,
  itemsList,
}) {
  const {
    billNumber,
    date,
    Expenses,
    discount,
    remaining,
    setSelected_commission_based_worker,
    customer,
    working,
    discoutFlag,
    setWorking,
    handlePrint,
    setNote,
    selectedDriver,
    setIsDiscountNumber,
    customDriverName,
    commission_based_worker_list,
    Note,
    isDiscountNumber,
    setBillNumber,
    setDate,
    setExpenses,
    setDiscount,
    sendBillToWhatsapp,
    setpeymentCurrencyOne,
    setpaymentcurrencyTwo,
    setShowCustomDriver,
    setSelectedDriver,
    darkmode,
    payed,
    store,
    setCustomDriverName,
    Selected_commission_based_worker,
    registers,
    showCustomDriver,
    qrData,
    selectedRegister,
    setSelectedRegister,
    drivers,
    updateDiscount,
    totalRemainingfunction,
    t,
    handleSell,
  } = SidebarSalesService({ selectedcustomer, itemsList, totalPurchase });

  const [api, contextHolder] = notification.useNotification();

  /* ======================= هشدار تخفیف ======================= */
  useEffect(() => {
    if (!discoutFlag) {
      api.warning({
        title: "هشدار تخفیف",
        description: "مقدار تخفیف که وارد کردید اشتباه است",
        placement: "top",
        duration: 6,
      });
    }
  }, [
    Expenses,
    discount,
    payed,
    selectedDriver,
    customDriverName,
    billNumber,
    totalPurchase,
    setpeymentCurrencyOne,
    setpaymentcurrencyTwo,
    discoutFlag,
  ]);

  /* ======================= عملیات فروش ======================= */
  const handleSellWithValidation = async () => {
    if (!discoutFlag) {
      api.warning({
        title: "هشدار تخفیف",
        description: "مقدار تخفیف که وارد کردید اشتباه است",
        placement: "top",
        duration: 6,
      });
      return;
    }

    if (totalRemainingfunction() < 0) {
      api.warning({
        title: "هشدار فروش",
        description:
          "قرضداری جدید از صفر کمتر شده، آیا می‌خواهید فروش انجام شود؟",
        placement: "topRight",
        duration: 60,
        actions: [
          <div key={"button"} className="flex gap-3">
            <Button
              key="cancel"
              onClick={() => {
                api.destroy();
                setWorking(false);
                try {
                  handleSell();
                } finally {
                  setWorking(false);
                }
              }}
            >
              لغو
            </Button>

            <Button
              key="ok"
              type="primary"
              onClick={() => {
                api.destroy();
                setWorking(true);
                try {
                  handleSell();
                  api.success({
                    title: "فروش انجام شد",
                    description: "فروش شما به موفقیت ثبت سیستم شد",
                    placement: "top",
                    duration: 2,
                    showProgress: true,
                  });
                } finally {
                  setWorking(false);
                }
              }}
            >
              تأیید
            </Button>
          </div>,
        ],
      });
    }
  };

  /* ======================= Collapse اصلاح شده ======================= */
  const collapseItems = [
    {
      key: "1",
      label: "گزینه‌های اضافی",
      children: (
        <>
          <DatePicker
            value={dayjs(date)}
            onChange={(d) => setDate(d)}
            style={{ width: "100%", marginBottom: 8 }}
          />

          <InputNumber
            style={{ width: "100%", marginBottom: 12 }}
            placeholder={t.sell_side_bar.paymentUSD}
            parser={faToEn}
            onChange={(e) => {
              setpaymentcurrencyTwo(Number(e));
              Number(faToEn());
            }}
          />

<div className="flex  gap-4 mb-2">

          <Select value={"Tax type"} onChange={(v)=>{}} style={{width:"100%"}}>
            <Option value="number">Fixed</Option>
            <Option value="%">%</Option>

          </Select>

           <InputNumber
              parser={faToEn}
              placeholder={"Tax"}
              style={{ width: "100%" }}
              onChange={(e) => {
                
              }}
              />
              </div>

          <div className="flex gap-4 mb-3">
            <Select
              value={selectedDriver}
              onChange={(value) => {
                if (value === "other") {
                  setShowCustomDriver(true);
                  setSelectedDriver("other");
                } else {
                  setSelectedDriver(value);
                  setShowCustomDriver(false);
                }
              }}
              style={{ width: "100%" }}
            >
              <Option value="">انتخاب راننده</Option>
              {drivers.map((d) => (
                <Option key={d.id} value={d.name}>
                  {d.name}
                </Option>
              ))}
              <Option value="other">{t.sell_side_bar.other}</Option>
            </Select>

            <InputNumber
              parser={faToEn}
              placeholder={t.sell_side_bar.expenses}
              style={{ width: "100%" }}
              onChange={(e) => {
                setExpenses(Number(e));
                Number(faToEn());
              }}
            />
          </div>

          <div className="flex gap-3 mb-3">
            <Select
              value={isDiscountNumber ? "number" : "%"}
              onChange={(value) => setIsDiscountNumber(value === "number")}
              style={{ width: "100%" }}
            >
              <Option value="number">{t.sell_side_bar.discountNumber}</Option>
              <Option value="%">{t.sell_side_bar.discountPercent}</Option>
            </Select>

            <InputNumber
              parser={faToEn}
              style={{ width: "100%" }}
              placeholder={t.sell_side_bar.discount}
              onChange={(e) => {
                Number(faToEn());
                setDiscount(Number(e));
                updateDiscount(e);
              }}
            />
          </div>

          {showCustomDriver && (
            <Input
              placeholder={t.sell_side_bar.driverName}
              value={customDriverName}
              onChange={(e) => setCustomDriverName(e.target.value)}
              style={{ marginBottom: 12 }}
            />
          )}

  <InputNumber
              parser={faToEn}
              style={{ width: "100%",marginBottom:"10px" }}
              placeholder={"Expense"}
              onChange={(e) => {
                Number(faToEn());
                setDiscount(Number(e));
                updateDiscount(e);
              }}
            />
          

          <TextArea
            placeholder={t.sell_side_bar.note}
            value={Note}
            onChange={(e) => setNote(e.target.value)}
            rows={1}
          />
        </>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <div
        className={`mx-auto p-3 shadow-md rounded-md w-full md:w-78 flex flex-col gap-5 print-area ${
          darkmode ? "bg-[#141414] border border-neutral-600" : "bg-white"
        }`}
      >
        {contextHolder}

        {/* ================= PRINT HEADER ================= */}
        <div className="hidden print:block border-b border-gray-300 pb-3">
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={5}>
                {store.name || t.sell_side_bar.companyName}
              </Title>
              <Text type="secondary">
                {store.phone || t.sell_side_bar.companyPhone}
              </Text>
              <br />
              <Text type="secondary">
                {store.address || t.sell_side_bar.companyAddress}
              </Text>
              <br />
              <Text italic type="secondary">
                {store.tagline || t.sell_side_bar.companyTagline}
              </Text>
            </Col>
          </Row>
          <Divider />
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.date}:</Text>
            <Text>{dayjs(date).format("DD MMM YYYY")}</Text>
          </Row>
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.name}:</Text>
            <Text>{customer?.name?.name || "---"}</Text>
          </Row>
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.lastName}:</Text>
            <Text>{customer.lastname || "---"}</Text>
          </Row>
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.billNumber}:</Text>
            <Text>{billNumber || "---"}</Text>
          </Row>
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.driverName}:</Text>
            <Text>{selectedDriver || customDriverName || "---"}</Text>
          </Row>
          {Note && (
            <Row justify="space-between">
              <Text strong>{t.sell_side_bar.note}:</Text>
              <Text>{Note}</Text>
            </Row>
          )}
        </div>

        {/* ================= SUMMARY ================= */}
        <div className="no-print">
          <div className="border-b border-gray-300">
            <Row justify="space-between">
              <Text>{t.sell_side_bar.total}:</Text>
              <Text>{totalPurchase}</Text>
            </Row>
            <Row justify="space-between">
              <Text>
                {t.sell_side_bar.discount}
                {isDiscountNumber ? "#" : "%"}
              </Text>
              <Text>{discount}</Text>
            </Row>
            <Row justify="space-between">
              <Text>{"Fare"}:</Text>
              <Text>{Expenses}</Text>
            </Row>
            <Row justify="space-between">
              <Text>{"Tax"}:</Text>
              <Text>{Expenses}</Text>
            </Row>
            <Row justify="space-between">
              <Text>{"Expenses"}:</Text>
              <Text>{Expenses}</Text>
            </Row>
            <Row justify="space-between">
              <Text>{t.sell_side_bar.remaining}:</Text>
              <Text>{remaining}</Text>
            </Row>
            <Row justify="space-between">
              <Text>{t.sell_side_bar.payed}:</Text>
              <Text>{payed}</Text>
            </Row>
          </div>
          <Row justify="space-between">
            <Text strong>{t.sell_side_bar.totalRemaining}:</Text>
            <Text strong>{totalRemainingfunction()}</Text>
          </Row>
        </div>

        {/* ================= INPUTS ================= */}
        <div className="no-print">
          <Row gutter={[12, 12]}>
            <Col span={24}>
              <InputNumber
                placeholder={t.sell_side_bar.billNumber}
                value={billNumber}
                style={{ width: "100%" }}
                className="text-center"
                parser={faToEn}
                onChange={() => setBillNumber()}
              />
            </Col>

            <Col span={24}>
              <InputNumber
                className="text-center"
                parser={faToEn}
                style={{ width: "100%" }}
                placeholder={t.sell_side_bar.paymentAFN}
                onChange={(e) => {
                  setpeymentCurrencyOne(Number(e));
                  Number(faToEn());
                }}
              />
            </Col>

            <Col style={{ width: "100%", marginBottom: 12 }}>
              <Select
                value={selectedRegister}
                onChange={setSelectedRegister}
                style={{ width: "100%" }}
              >
                {registers.map((r) => (
                  <Option key={r.id} value={r.id}>
                    {r.label}
                  </Option>
                ))}
              </Select>
            </Col>
          </Row>

          {/* ======================= Collapse اصلاح شده ======================= */}
          <Collapse items={collapseItems}  />

          {/* ======================= دکمه فروش ======================= */}
        
            <Button
              type="primary"
              block
              className="my-3"
              icon={<ShoppingCartOutlined />}
              onClick={handleSellWithValidation}
              loading={working}
            >
              {t.sell_side_bar.sell}
            </Button>
          

          <Row className="flex justify-between">
            <Col>
              <Button
                block
                icon={<PrinterOutlined />}
                onClick={handlePrint}
                loading={working}
              >
                {t.sell_side_bar.sellPrint}
              </Button>
            </Col>
            <Col>
              <Button
                block
                icon={<WhatsAppOutlined />}
                onClick={sendBillToWhatsapp}
                loading={working}
              >
                {t.sell_side_bar.sendWhatsapp}
              </Button>
            </Col>
          </Row>
        </div>

        {/* ================= PRINT FOOTER ================= */}
        <div className="hidden print:flex flex-col border-t border-gray-300 pt-5">
          <Row justify="space-between" align="middle">
            <Col>
              <Row justify="space-between">
                <Text>{t.sell_side_bar.total}:</Text>
                <Text>${totalPurchase || 0}</Text>
              </Row>
              <Row justify="space-between">
                <Text>{t.sell_side_bar.remaining}:</Text>
                <Text>${remaining}</Text>
              </Row>
              <Row justify="space-between">
                <Text>{t.sell_side_bar.discount}:</Text>
                <Text>${discount}</Text>
              </Row>
              <Row justify="space-between">
                <Text>{t.sell_side_bar.expenses}:</Text>
                <Text>${Expenses}</Text>
              </Row>
              <Divider />
              <Row justify="space-between">
                <Text strong>{t.sell_side_bar.totalRemaining}:</Text>
                <Text strong>${totalRemainingfunction()}</Text>
              </Row>
            </Col>
            <Col>
              <QRCode value={qrData} size={120} />
            </Col>
          </Row>
          <Text className="text-center mt-2">{t.sell_side_bar.generatedBy}</Text>
        </div>
      </div>
    </ConfigProvider>
  );
}
