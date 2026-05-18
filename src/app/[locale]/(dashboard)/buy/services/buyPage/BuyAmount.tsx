// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Button, DatePicker, InputNumber, notification, Select } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations'; // مسیر واقعی provider شما
import faToEn from "@/services/helper";
import { Trash } from "lucide-react";
import Presalsemodal from "../../pages/preBuy";
import dayjs from "dayjs";

export default function Use‌BuyAmountLogic({
  items,
  setItems,
  selectedProduct,
  productData,
  warehouseOptions = ["Main", "Warehouse A", "Warehouse B"],
  setTotalPurchase,
  setshowSellAmountModel,
  setselectCustomerflg,
  isPreSalePage = false,
  darkmode = false, // مقدار پیش فرض
}) {
  const lastProductRef = useRef(null);
  const unitOptions = ["عدد", "بسته", "کیلو", "گرم", "لیتر"];
  const [customFieldName, setcustomFieldName] = useState("custom field name");
  const [openPreSale, setOpenPreSale] = useState(null);
  const [visible, setVisible] = useState(true);
  const [preSaleCount, setpreSaleCount] = useState(0);
  const [flags, setFlags] = useState({
    discountPercent: true,
    discountAmount: true,
    showDiscount: true,
    showCustomField: true,
    ShowexpireDate: true,
    showSellPrice: true,
    showStock: true,
    showTotal: true,
    showTax: true,
    showBuyCurrency: true,
    showSellCurrency: true,
    showBuyUnit: true,
    showSellUnit: true,
    showDiscountAmount:true,
    showDiscountPercent:true,

  });

  // ایجاد notification instance
  const [api, contextHolder] = notification.useNotification();

  // ---------------- محاسبه کل خرید ----------------
  useEffect(() => {
    const total = items.reduce((acc, item) => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.unitPrice) || 0;
      const discountPercent = Number(item.discountPercent || 0);
      const discountAmount = Number(item.discountAmount || 0);
      const totalDiscount = discountAmount + (price * discountPercent) / 100;
      const priceAfterDiscount = Math.max(price - totalDiscount, 0);
      let taxAmount = 0;

      if (item.taxType === "percent") {
        taxAmount = (priceAfterDiscount * qty * safeNumber(item.taxValue, 0)) / 100;
      } else if (item.taxType === "fixed") {
        taxAmount = safeNumber(item.taxValue, 0);
      }

      return acc + (qty * priceAfterDiscount + taxAmount);

    }, 0);
    setTotalPurchase(total);
  }, [items, setTotalPurchase]);

  // ---------------- افزودن محصول جدید ----------------
  useEffect(() => {
    if (!selectedProduct) return;
    if (lastProductRef.current === selectedProduct.id) return;
    lastProductRef.current = selectedProduct.id;

    const data = productData.find((p) => p.id === selectedProduct.id);
    if (!data) return;

    setItems((prev) => {
      const exists = prev.find((i) => i.id === selectedProduct.id);
      if (exists) {
        const newQty = (Number(exists.quantity) || 0) + 1;
        const newStock = Math.max(0, exists.stock - 1);
        return prev.map((i) =>
          i.id === selectedProduct.id
            ? {
              ...i,
              quantity: newQty,
              stock: newStock,
              preSale: newStock < 1,
            }
            : i
        );
      }

      const initialStock = data.stock - 1;
      return [
        ...prev,
        {
          id: selectedProduct.id,
          name: selectedProduct.name,
          quantity: 1,
          unitPrice: data.costPrice,
          unit: "",
          warehouse: warehouseOptions[0],
          stock: initialStock,
          costPrice: data.costPrice,
          note: "",
          commission: false,
          preSale: initialStock < 1,
          deliveryDate: null,
          discountAmount: 0,
          discountPercent: 0,
          taxType: "percent",   // نوع مالیات
          taxValue: 0,
        },
      ];
    });
  }, [selectedProduct, productData, setItems, warehouseOptions]);

  const safeNumber = (v, min = 0) => {
    if (v === null || v === undefined || isNaN(v)) return min;
    return Math.max(v, min);
  };

  // ---------------- تغییر مقادیر با Validation ----------------
  const update = (id, field, value) => {
    if (value === null || value === undefined) return;

    setItems((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          if (field === "unitPrice") {
            const sellPrice = Number(value);
            const costPrice = Number(i?.costPrice ?? 0);
            if (costPrice > 0 && sellPrice < costPrice) {
              setTimeout(() => {
                api.warning({
                  placement: "top",
                  message: "هشدار قیمت فروش",
                  description: "قیمت فروش کمتر از قیمت تمام‌شده است",
                  duration: 12,
                  actions: (
                    <Button onClick={() => api.destroy()}>OK</Button>
                  ),
                });
              }, 0);
            }
          }

          let updated = { ...i, [field]: value };

          const totalPrice = updated.unitPrice * updated.quantity;
          const totalDiscount =
            (updated.discountAmount || 0) +
            (updated.unitPrice * (updated.discountPercent || 0)) / 100;

          if (field === "discountPercent" && (value < 0 || value > 100)) {
            setTimeout(() => {
              notification.error({
                placement: "top",
                message: "مجموع تخفیف از قیمت کل بیشتر نمی‌تواند باشد",
              });
            }, 0);
            updated.discountPercent = 0;
          }

          if (totalDiscount > totalPrice) {
            api.error({
              placement: "top",
              message: "مجموع تخفیف از قیمت کل بیشتر نمی‌تواند باشد",
            });
            updated.discountAmount = 0;
            updated.discountPercent = 0;
          }

          if (field === "quantity" && value < 0) updated.quantity = 0;
          if (field === "unitPrice" && value < 0) updated.unitPrice = 0;

          if (field === "quantity") {
            const delta = value - i.quantity;
            updated.stock = Math.max(0, i.stock - delta);
            updated.preSale = updated.stock < 1;
          }

          updated.preSale = updated.stock < 1;

          return updated;
        }
        return i;
      })
    );
  };

  const remove = (id) => {
    setItems((prev) => {
      if (prev.length === 1) {
        setshowSellAmountModel(false);
        setselectCustomerflg(false);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  // ---------------- ستون‌های جدول ----------------
  const columns = useMemo(
    () => [
      {
        title: "Product",
        dataIndex: "name",
        align: "center",
        width: 240,
        render: (text) => (
          <span className={`text-sm ${darkmode ? "text-white" : ""}`}>{text}</span>
        ),
      },
      {
        title: "Qty",
        align: "center",
        width: 10,
        render: (_, record) => (
          <InputNumber
            min={0}
            style={{ width: 50 }}
            value={record.quantity}
            parser={faToEn}
            onChange={(v) => update(record.id, "quantity", safeNumber(v, 0))}
          />
        ),
      },
      {
        title: "Unit Price",
        align: "center",
        width: 80,
        render: (_, record) => (
          <InputNumber
            min={0}
            style={{ width: 70 }}
            value={record.unitPrice}
            parser={faToEn}
            onChange={(v) => update(record.id, "unitPrice", safeNumber(v, 0))}
          />
        ),
      },

      {
        title: "Warehouse",
        align: "center",
        width: 80,
        render: (_, record) => {
          const warehouseValue = record.preSale
            ? record.warehouse || "Pre-Sale"
            : warehouseOptions.includes(record.warehouse)
              ? record.warehouse
              : undefined;

          return (
            <Select
              value={warehouseValue}
              style={{ width: 120 }}
              onChange={(v) => update(record.id, "warehouse", v)}
              options={
                record.preSale
                  ? ["Pre-Sale", ...warehouseOptions].map((w) => ({ label: w, value: w }))
                  : warehouseOptions.map((w) => ({ label: w, value: w }))
              }
            />
          );
        },
      },
      ...(flags.showStock ?[

        {
          title: "Stock",
          dataIndex: "stock",
          align: "center",
          width: 20,
          render: (v) => safeNumber(v, 0),
        },
      ]:[]),
        
      ...(flags.ShowexpireDate
        ? [
          {
            title: "Expire Date",
            align: "center",
            width: 140,
            render: (_, record) => (
              <DatePicker
                style={{ width: 120 }}
                disabledDate={(current) =>
                  current && current < dayjs().startOf("day")
                }
                value={record.expireDate ? dayjs(record.expireDate) : null}
                onChange={(date) =>
                  update(
                    record.id,
                    "expireDate",
                    date ? date.toISOString() : null
                  )
                }
                format="YYYY-MM-DD"
              />
            ),
          },
        ]
        : []),


      ...(flags.showSellPrice
        ? [
          {
            title: "sell price",
            align: "center",
            width: 20,
            render: (_, record) => (
              <InputNumber style={{ width: 60 }} min={0} max={10000} defaultValue={0} />
            ),
          },

        ]
        : []),
        ...(flags.showTotal?[

          {
            title: "Total",
            align: "center",
            width: 80,
            render: (_, record) => {
              const quantity = safeNumber(record.quantity, 0);
              const unitPrice = safeNumber(record.unitPrice, 0);
              const discountAmount = safeNumber(record.discountAmount, 0);
              const discountPercent = safeNumber(record.discountPercent, 0);
              
          const totalDiscount = discountAmount + (unitPrice * discountPercent) / 100;
          const priceAfterDiscount = Math.max(unitPrice - totalDiscount, 0);
          let taxAmount = 0;
          
          if (record.taxType === "percent") {
            taxAmount = (priceAfterDiscount * quantity * safeNumber(record.taxValue, 0)) / 100;
          } else if (record.taxType === "fixed") {
            taxAmount = safeNumber(record.taxValue, 0);
          }
          
          
          return (priceAfterDiscount * quantity + taxAmount).toFixed(2);
          
        },
      },
    ]:[]),

      {
        title: "Action",
        align: "center",
        width: 20,
        render: (_, record) => (
          <div className="flex gap-3">
            <Button danger type="text" onClick={() => remove(record.id)}>
              <Trash size={16} />
            </Button>

            {record.stock < 1 && (
              <>
                <Button
                  type="primary"
                  onClick={() => {
                    setOpenPreSale(record);
                    setVisible(true);
                  }}
                >
                  Pre-Sale
                </Button>
                {openPreSale?.id === record.id && (
                  <Presalsemodal
                    id={record.id}
                    setVisible={setVisible}
                    visible={visible}
                    product={record}
                    onClose={() => setOpenPreSale(null)}
                  />
                )}
              </>
            )}
          </div>
        ),
      },
    ],
    [darkmode, update, remove, openPreSale, visible]
  );

  return {
    flags,
    columns,
    update,
    remove,
    flags,
    darkmode,
    setFlags,
    unitOptions,
    openPreSale,
    setOpenPreSale,
    visible,
    setVisible,
    customFieldName,
    setcustomFieldName,
    safeNumber,
    lastProductRef,
    api,
    contextHolder,
    isPreSalePage,
  };
}
