// @ts-nocheck
"use client";
// @ts-nocheck
// ================================ imports ============================
import React, { useState, useEffect } from "react";
import { fetchProductById } from "../../services/stockService";
import {
  Spin,
  Alert,
  Popover,
  Row,
  Col,
  Divider,
  Skeleton,
  Card as AntCard,
  Statistic,
  Table as AntTable,
  Tag,
} from "antd";
import {
  InfoCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import Header from "../../components/profile/header";
import ProductKPICards from "../../components/profile/cards";
import Charts from "../../components/profile/charts";
import Table from "../../components/profile/table";
// ========================== end of imports ============================

// ============================ logic and functions ============================

// ============================= end of logic and functions ============================

// =============================  main function  ============================
const ProductProfilePage = ({ params }) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadParamsAndFetch = async () => {
      const resolvedParams = await params;
      const id = resolvedParams.id;

      const fetchProduct = async () => {
        console.log("Calling fetchProductById with:", id);
        try {
          setLoading(true);
          setError(null);
          const data = await fetchProductById(id);
          console.log("Fetched data:", data);
          setProduct(data);
        } catch (err) {
          console.log("Error:", err.message);
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      fetchProduct();
    };

    loadParamsAndFetch();
  }, [params]);

  if (loading) {
    return (
      <div className="flex flex-col gap-8 justify-center items-center w-full p-8">
        <Skeleton active />
        <Skeleton active />
        <Skeleton active />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96">
        <Alert message="خطا" description={error} type="error" showIcon />
      </div>
    );
  }

  // Status
  const getStatus = () => {
    const statuses = [];
    if (!product.isActive) statuses.push("غیرفعال");
    if (product.expiryDate && new Date(product.expiryDate) < new Date())
      statuses.push("منقضی");
    if (product.physicalQty < product.minQty) statuses.push("کم موجودی");
    if (statuses.length === 0) statuses.push("نرمال");
    return statuses;
  };

  const status = getStatus();

  return (
    <div className="product-profile-page p-4">
      {/* header */}

      <Header params={product}></Header>
      <Divider></Divider>
      {/* cards */}
      <ProductKPICards product={product} />

      {/* charts */}
      <Charts product={product} />
      {/* table */}
      {/* This table displays transactions related to the product, including purchases and sales */}
      {/* In ACCA accounting, this helps track inventory movements and financial transactions for accurate reporting */}
      <Table purchases={product.bills || []} sales={product.sales || []} />
    </div>
  );
};

export default ProductProfilePage;
