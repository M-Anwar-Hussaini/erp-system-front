// @ts-nocheck
"use client";
// @ts-nocheck

import { Drawer, Row, Col } from "antd";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import SidebarSales from "../sellPageComponents/SidebarSales";
import SellAmount from "../sellPageComponents/SellAmount";

const warehouses = ["Main", "Branch"];
const units = ["pcs", "box"];

export default function EditSaleDrawer({ visible, record, onClose }) {
  /* ===== STATE ===== */
  const [items, setItems] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentAFN, setPaymentAFN] = useState(0);
  const [paymentUSD, setPaymentUSD] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [note, setNote] = useState("");
  const [commissionPerson, setCommissionPerson] = useState(null);
  const [date, setDate] = useState(dayjs());

  const [totalPurchase, setTotalPurchase] = useState(0);
  const [payed, setPayed] = useState(0);
  const [discount, setDiscount] = useState(0);

  /* ===== STATIC TEST DATA ===== */
  useEffect(() => {
    setItems([
      {
        id: 1,
        name: "Product A", // حتما name باشد
        quantity: 2,
        sellPrice: 50,
        unit: "pcs",
        warehouse: "Main",
        stock: 10,
        discountAmount: 0,
        discountPercent: 0,
        total: 100,
      },
      {
        id: 2,
        name: "Product B",
        quantity: 1,
        sellPrice: 150,
        unit: "box",
        warehouse: "Branch",
        stock: 5,
        discountAmount: 0,
        discountPercent: 0,
        total: 150,
      },
    ]);

    // اگر record نداریم، دیتاهای تستی بگذار
    // if (!record) {

    // }

    // else {
    //   // اگر record موجود است، از آن استفاده کن
    //   setItems(
    //     record.items.map((i) => ({
    //       ...i,
    //       total: i.quantity * i.sellPrice,
    //     }))
    //   );
    //   setDiscountAmount(record.discountAmount || 0);
    //   setDiscountPercent(record.discountPercent || 0);
    //   setPaymentAFN(record.paymentAFN || 0);
    //   setPaymentUSD(record.paymentUSD || 0);
    //   setExpenses(record.expenses || 0);
    //   setNote(record.note || "");
    //   setCommissionPerson(record.commissionPerson || null);
    //   setDate(dayjs(record.date));
    // }
  }, [record]);

  /* ===== CALCULATIONS ===== */
  useEffect(() => {
    const total = items.reduce((acc, item) => {
      const qty = item.quantity || 0;
      const price = item.sellPrice || 0;
      const totalDiscount =
        (item.discountAmount || 0) +
        ((item.discountPercent || 0) * price) / 100;
      const priceAfterDiscount = Math.max(price - totalDiscount, 0);
      return acc + qty * priceAfterDiscount;
    }, 0);

    setTotalPurchase(total);
    setPayed(paymentAFN + paymentUSD);
  }, [items, paymentAFN, paymentUSD]);

  const paid = paymentAFN + paymentUSD;
  const remaining =
    totalPurchase -
    discountAmount -
    (totalPurchase * discountPercent) / 100 -
    paid +
    expenses;

  /* ===== UI ===== */
  return (
    <Drawer
      open={visible}
      size={1300}
      onClose={onClose}
      destroyOnHidden
      title={`Edit Sale – ${record?.invoice || "TEST"}`}
    >
      <Row gutter={24}>
        {/* ستون محصولات و SellAmount */}
        <Col span={16}>
          <SellAmount
            items={items}
            setItems={setItems}
            record={record || {}}
            selectedProduct={null}
            setTotalPurchase={setTotalPurchase}
            productData={items} // دیتاهای تست
            warehouseOptions={warehouses}
            preSaleFlag={true}
          />
        </Col>

        {/* ستون Summary و SidebarSales */}
        <Col span={8}>
          <SidebarSales
          preSaleFlag={true}

            totalPurchase={totalPurchase}
            itemsList={items}
            Expenses={expenses}
            discount={discountAmount + (totalPurchase * discountPercent) / 100}
            remaining={remaining}
            payed={paid}
            setExpenses={setExpenses}
            setDiscount={setDiscount}
          />
        </Col>
      </Row>
    </Drawer>
  );
}
