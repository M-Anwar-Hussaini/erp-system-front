// @ts-nocheck
import React, { useEffect, useState } from "react";
import { Table, Tag, Spin, Card } from "antd";

// شبیه‌سازی API محصولات
const fetchProducts = () =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, name: "کابل USB", stock: 3, minStock: 5 },
        { id: 2, name: "هارد اکسترنال", stock: 10, minStock: 5 },
        { id: 3, name: "ماوس", stock: 2, minStock: 3 },
        { id: 4, name: "کیبورد", stock: 6, minStock: 5 },
        { id: 5, name: "هدست", stock: 1, minStock: 4 },
      ]);
    }, 800); // شبیه‌سازی تأخیر شبکه
  });

const InventoryReport = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // فراخوانی "API"
  useEffect(() => {
    fetchProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  // فیلتر محصولات کم‌موجودی
  const lowStockProducts = products.filter((p) => p.stock < p.minStock);

  const columns = [
    {
     align:"center", title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
     align:"center", title: "نام محصول",
      dataIndex: "name",
      key: "name",
    },
    {
     align:"center", title: "موجودی فعلی",
      dataIndex: "stock",
      key: "stock",
      render: (stock, record) => (
        <span style={{ color: stock < record.minStock ? "red" : "black" }}>
          {stock}
        </span>
      ),
    },
    {
     align:"center", title: "حداقل موجودی",
      dataIndex: "minStock",
      key: "minStock",
    },
    {
     align:"center", title: "وضعیت",
      key: "status",
      render: (_, record) =>
        record.stock < record.minStock ? (
          <Tag color="red">کم مانده</Tag>
        ) : (
          <Tag color="green">کافی</Tag>
        ),
    },
  ];

  return (
    <div className="w-full">
      <Card style={{ borderRadius: 12 }} title="گزارش کمبود موجودی محصولات" >

      {loading ? (
        <Spin tip="در حال بارگذاری..." size="large" />
      ) : (
        <Table
        dataSource={lowStockProducts}
        columns={columns}
        rowKey="id"
        pagination={false}
        size="small"
        bordered
        />
      )}
      </Card>
    </div>
  );
};

export default InventoryReport;