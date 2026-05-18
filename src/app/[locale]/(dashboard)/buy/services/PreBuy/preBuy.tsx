// @ts-nocheck
import { useState, useMemo } from "react";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button, Space, Tag } from "antd";
/* ================= CONSTANTS ================= */
export const STATUS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const PRODUCTS = ["Laptop", "Phone", "Tablet", "Monitor"];
export const SELLERS = ["User1", "User2", "User3"];

/* ================= MOCK DATA ================= */
const DATA = Array.from({ length: 40 }).map((_, i) => {
  const items = Array.from({ length: Math.floor(Math.random() * 3) + 1 }).map(() => {
    const quantity = Math.floor(Math.random() * 5) + 1;
    const stock = Math.floor(Math.random() * 10);
    const sellPrice = Math.floor(Math.random() * 500) + 100;
    return {
      key: Math.random().toString(),
      product: PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)],
      quantity,
      stock,
      sellPrice,
      total: quantity * sellPrice,
    };
  });

  return {
    key: String(i + 1),
    preSaleNo: `PS-${1000 + i}`,
    customer: ["Ali", "Sara", "John", "Mary"][i % 4],
    seller: SELLERS[i % 3],
    status: STATUS.PENDING,
    date: dayjs().subtract(i % 7, "day").format("YYYY-MM-DD"),
    expireAt: dayjs().add((i % 5) - 2, "day").format("YYYY-MM-DD"),
    items,
  };
});

export default function usePreSalePage(filters, rejectItem, setRejectItem, setRejectReason) {


    

  const [data, setData] = useState(DATA);

  const isExpired = (r) =>
    r.status === STATUS.PENDING &&
    dayjs().isAfter(dayjs(r.expireAt), "day");

  const filteredData = useMemo(() => {
    let result = [...data];

    if (filters.status)
      result = result.filter((i) => i.status === filters.status);

    if (filters.product)
      result = result.filter((i) =>
        i.items.some((it) => it.product === filters.product)
      );

    if (filters.seller)
      result = result.filter((i) => i.seller === filters.seller);

    if (filters.range?.length === 2)
      result = result.filter((i) =>
        dayjs(i.date).isBetween(filters.range[0], filters.range[1], "day", "[]")
      );

    return result;
  }, [data, filters]);

  const approve = (record) => {
    if (record.items.some((i) => i.stock < i.quantity)) return;
    setData((prev) =>
      prev.map((i) =>
        i.key === record.key ? { ...i, status: STATUS.APPROVED } : i
      )
    );
  };

  const reject = () => {
    setData((prev) =>
      prev.map((i) =>
        i.key === rejectItem.key ? { ...i, status: STATUS.REJECTED } : i
      )
    );
    setRejectItem(null);
    setRejectReason("");
  };

  const exportExcel = () => {
    const rows = filteredData.flatMap((p) =>
      p.items.map((it) => ({
        Invoice: p.preSaleNo,
        Product: it.product,
        Quantity: it.quantity,
        Total: it.total,
        Status: isExpired(p) ? "Expired" : p.status,
      }))
    );

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PreSales");
    XLSX.writeFile(wb, "pre-sales.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    autoTable(doc, {
      head: [["Invoice", "Product", "Qty", "Total", "Status"]],
      body: filteredData.flatMap((p) =>
        p.items.map((it) => [
          p.preSaleNo,
          it.product,
          it.quantity,
          it.total,
          isExpired(p) ? "Expired" : p.status,
        ])
      ),
    });
    doc.save("pre-sales.pdf");
  };

  const summary = useMemo(() => ({
    total: filteredData.length,
    pending: filteredData.filter((i) => i.status === STATUS.PENDING).length,
    approved: filteredData.filter((i) => i.status === STATUS.APPROVED).length,
    rejected: filteredData.filter((i) => i.status === STATUS.REJECTED).length,
  }), [filteredData]);

  const columns = [
    { title: "Invoice", dataIndex: "preSaleNo", align: "center" },
    { title: "Customer", dataIndex: "customer", align: "center" },
    { title: "Seller", dataIndex: "seller", align: "center" },
    {
      title: "Status",
      align: "center",
      render: (_, r) =>
        isExpired(r)
          ? <Tag>Expired</Tag>
          : <Tag color={r.status === STATUS.APPROVED ? "green" : "gold"}>{r.status}</Tag>,
    },
    {
      title: "Actions",
      align: "center",
      render: (_, r) =>
        r.status === STATUS.PENDING && !isExpired(r) && (
          <Space>
            <Button onClick={() => approve(r)} type="primary">Approve</Button>
            <Button danger onClick={() => setRejectItem(r)}>Reject</Button>
          </Space>
        ),
    },
  ];

  return {
    columns,
    summary,
    exportExcel,
    exportPDF,
    reject,
    filteredData,
  };
}
