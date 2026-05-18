// @ts-nocheck
"use client";
// @ts-nocheck

import { useAppTranslations } from '@/hooks/use-app-translations';
import { useEffect, useState } from "react";

import { useDispatch, useSelector } from "react-redux";

export default function SidebarSalesService({
  selectedcustomer,
  totalPurchase,
}) {
  /* =======================
     Payments
  ======================= */
  const [peymentCurrencyOne, setpeymentCurrencyOne] = useState(0); // واحد اصلی
  const [paymentcurrencyTwo, setpaymentcurrencyTwo] = useState(0); // ارز دوم

  const [discoutFlag, setdiscoutFlag] = useState(true);
  const currencyRate = useSelector((state) => state.currencyRate.currencyRate2);

  const payed =
    Number(peymentCurrencyOne || 0) +
    Number(paymentcurrencyTwo || 0) * Number(currencyRate || 0);

  /* =======================
     Static Data
  ======================= */
  const store = {
    name: "My Store",
    whatsapp: "+93797542547",
    phone: "+1234567890",
    address: "123 Main Street, City, Country",
    tagline: "Your Trusted Store",
  };

  const customer = {
    id:1,
    name: selectedcustomer,
    lastname: "Richard Doe",
    PhoneNumber: "+93 766805049",
  };

  const updateDiscount = (value) => {
    let validated = Number(value) || 0;

    if (isDiscountNumber) {
      // تخفیف عددی: نباید بیشتر از totalPurchase باشد
      if (validated < totalPurchase) {
        setdiscoutFlag(true);
      } else {
        setdiscoutFlag(false);
      
      }
    } else {
      // تخفیف درصدی: نباید بیشتر از 100 باشد
      if (validated > 100) {
        setdiscoutFlag(false);
      
      }else   setdiscoutFlag(true);

      // تبدیل درصد به مبلغ عددی
      validated = (validated / 100) * totalPurchase;
    }

    setDiscount(validated);
  };

  /* =======================
     States
  ======================= */
  const { darkmode, t } = useAppTranslations();

  const registers = [
    { id: "main", label: t.sell_side_bar.selectRegister },
    { id: "drawer-1", label: "Register 1" },
    { id: "drawer-2", label: "Register 2" },
  ];

  const [selectedRegister, setSelectedRegister] = useState(
    registers[0]?.id || "",
  );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [billNumber, setBillNumber] = useState();

  const [Note, setNote] = useState("");
  const [working, setWorking] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [Expenses, setExpenses] = useState(0);
  const [isDiscountNumber, setIsDiscountNumber] = useState(true);

  const [message, setMessage] = useState(
    "Thank you for your excellent service! سلام عشقم این پیام یک متن تستیه",
  );
  useEffect(()=>{
    setBillNumber(generateBillNumber())
  },[])

  function generateBillNumber() {
    const today = new Date();

    const datePart =
      today.getFullYear().toString().slice(-2) +
      String(today.getMonth() + 1).padStart(2, "0") +
      String(today.getDate()).padStart(2, "0");

    const storageKey = `bill-seq-${datePart}`;

    // آخرین شماره ذخیره‌شده برای امروز
    const lastSeq = Number(localStorage.getItem(storageKey)) || 0;

    const nextSeq = lastSeq + 1;

    // ذخیره سریال جدید
    localStorage.setItem(storageKey, nextSeq);

    const serialPart = String(nextSeq).padStart(5, "0");

    return `${datePart}-${serialPart}`;
  }

  /* =======================
     Logistics
  ======================= */
  const [selectedDriver, setSelectedDriver] = useState("");
  const [showCustomDriver, setShowCustomDriver] = useState(false);
  const [customDriverName, setCustomDriverName] = useState("");

  const [
    Selected_commission_based_worker,
    setSelected_commission_based_worker,
  ] = useState();

  const [commission_based_worker_list, setCommission_based_worker_list] =
    useState([
      { id: 1, name: "Ahmad" },
      { id: 2, name: "Karim" },
      { id: 3, name: "Sami" },
      { id: 4, name: "Latif" },
    ]);

  const drivers = [
    { id: 1, name: "Ahmad" },
    { id: 2, name: "Karim" },
    { id: 3, name: "Sami" },
    { id: 4, name: "Latif" },
  ];

  const remaining = 100; // باقی‌داری قبلی
  const itemsList = []; // لیست کالاها

  /* =======================
     Core Calculation
  ======================= */
  function totalRemainingfunction() {
    
    const expenses = Number(Expenses);
    const total = Number(totalPurchase);
    const disc = Number(discount);
    const remain = Number(remaining);

    const paidBase = Number(peymentCurrencyOne);
    const paidSecond = Number(paymentcurrencyTwo);

    return (
      remain + total + expenses - disc - paidBase - paidSecond * currencyRate
    );
  }


  /* =======================
     WhatsApp Helpers
  ======================= */
  const whatsappMessage = ({ customer, billNumber }) => `
*Customer Name:* ${customer.name}
*Last Name:* ${customer.lastname}
*Bill Number:* ${billNumber}

${message}
`;

  const storeWhatsapp = store?.whatsapp || "";
  const cleanNumber = storeWhatsapp.replace(/[^0-9]/g, "");
  const qrData = `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(
    whatsappMessage({ customer, billNumber }),
  )}`;

  /* =======================
     Payload Builder
  ======================= */
  const buildPayload = () => ({
    totalPurchase,
    previousRemaining: remaining,
    newRemaining: totalRemainingfunction(),
    payments: {
      base: peymentCurrencyOne,
      second: paymentcurrencyTwo,
      rate: currencyRate,
    },
    register: selectedRegister,
    date,
    billNumber,
    note: Note,
  });

  /* =======================
     Actions
  ======================= */
  const onSell = async (payload) => {
    console.log("SELL PAYLOAD:", payload);
  };

  const handleSell = async () => {
    setWorking(true);
    try {
      await onSell(buildPayload());
    } finally {
      setWorking(false);
    }
  };

  const handlePrint = async () => {
    setWorking(true);
    try {
      setTimeout(() => window.print(), 500);
    } finally {
      setWorking(false);
    }
  };

  const sendBillToWhatsapp = async () => {
    try {
      const customerNumber = customer.PhoneNumber.replace(/[^0-9]/g, "");

      const productList = itemsList
        .map(
          (item, index) =>
            `${index + 1}. ${item.name} - ${item.quantity} ${
              item.unit
            } x ${item.unitPrice.toLocaleString()} USD`,
        )
        .join("\n");

      const finalTotal = totalRemainingfunction();

      const msg = `
سلام ${customer.name}

شماره فاکتور: ${billNumber}

${productList}

پرداخت:
- واحد اصلی: ${peymentCurrencyOne}
- ارز دوم: ${paymentcurrencyTwo} (نرخ ${currencyRate})

باقی‌داری جدید: ${finalTotal}
`;

      window.open(
        `https://api.whatsapp.com/send?phone=${customerNumber}&text=${encodeURIComponent(
          msg,
        )}`,
        "_blank",
      );
    } finally {
      setWorking(false);
    }
  };

  /* =======================
     Service Output
  ======================= */
  return {
    buildPayload,
    totalRemainingfunction,
    handleSell,
    setShowCustomDriver,
    setSelectedDriver,
    handlePrint,
    setCustomDriverName,
    setDiscount,
    setDate,
    remaining,
    setBillNumber,
    setNote,
    Expenses,
    setExpenses,
    setpeymentCurrencyOne,
    setpaymentcurrencyTwo,
    sendBillToWhatsapp,
    working,
    handlePrint,
    sendBillToWhatsapp,
    updateDiscount,
    qrData,
    setIsDiscountNumber,
    qrData,
    setSelected_commission_based_worker,
    commission_based_worker_list,
    setCommission_based_worker_list,
    darkmode,
    selectedRegister,
    setSelectedRegister,
    registers,
    showCustomDriver,
    Selected_commission_based_worker,
    store,
    t,
    customer,
    selectedDriver,
    discoutFlag,
    customDriverName,
    discount,
    Note,
    isDiscountNumber,
    payed,
    billNumber,
    totalRemainingfunction,
    drivers,
    setWorking,
  };
}
