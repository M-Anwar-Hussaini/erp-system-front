// @ts-nocheck
import React, { useEffect, useState } from "react";
import { Table, Tag, Spin, Card, Select } from "antd";

const { Option } = Select;

// شبیه‌سازی API محصولات با تعداد فروش در بازه‌های مختلف
const fetchProducts = (range) =>
  new Promise((resolve) => {
    setTimeout(() => {
      const allData = [
        { id: 1, name: "کابل USB", sold: { "6_month": 50, "1_year": 120, "all": 200 } },
        { id: 2, name: "هارد اکسترنال", sold: { "6_month": 120, "1_year": 250, "all": 400 } },
        { id: 3, name: "ماوس", sold: { "6_month": 70, "1_year": 180, "all": 300 } },
        { id: 4, name: "کیبورد", sold: { "6_month": 30, "1_year": 90, "all": 150 } },
        { id: 5, name: "هدست", sold: { "6_month": 80, "1_year": 200, "all": 300 } },
      ];

      const filtered = allData.map((p) => ({ ...p, sold: p.sold[range] }));
      resolve(filtered);
    }, 500);
  });

const TopSellingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("6_month");

  useEffect(() => {
    setLoading(true);
    fetchProducts(range).then((data) => {
      const sorted = data.sort((a, b) => b.sold - a.sold);
      setProducts(sorted);
      setLoading(false);
    });
  }, [range]);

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
     align:"center", title: "تعداد فروش",
      dataIndex: "sold",
      key: "sold",
      render: (sold) => <b>{sold}</b>,
    },
    {
     align:"center", title: "وضعیت فروش",
      key: "status",
      render: (_, record, index) => {
        if (index === 0) return <Tag color="gold">پرفروش‌ترین</Tag>;
        if (index < 3) return <Tag color="green">محصول محبوب</Tag>;
        return <Tag color="blue">محصول</Tag>;
      },
    },
  ];

  return (
    <div className="w-full" >
      <Card
        style={{ borderRadius: 12 }}
        title="گزارش محصولات پرفروش"
        extra={
          <Select value={range} onChange={setRange} style={{ width: 150 }}>
            <Option value="6_month">۶ ماه اخیر</Option>
            <Option value="1_year">۱ سال اخیر</Option>
            <Option value="all">از ابتدا تا حال</Option>
          </Select>
        }
      >
        {loading ? (
          <Spin tip="در حال بارگذاری..." size="large" />
        ) : (
          <Table
            dataSource={products}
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

export default TopSellingProducts;