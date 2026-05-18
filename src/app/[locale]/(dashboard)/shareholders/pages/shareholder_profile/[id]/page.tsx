// @ts-nocheck
"use client";
// @ts-nocheck
// ================================ imports ============================
import React, { useState, useEffect } from "react";
import { Spin, Alert, Popover, Row, Col, Divider, Skeleton } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import Card from "../../../components/profile/cards";
import Header from "../../../components/profile/header";
import Charts from "../../../components/profile/charts";
import Table from "../../../components/profile/table";
// ========================== end of imports ============================

// ============================ logic and functions ============================
// const fetchShareholderProfile = async (id) => {
//   // API call to get shareholder profile by ID
//   // GET /api/shareholders/{id}
//   const res = await fetch(`/api/shareholders/${id}`);
//   if (!res.ok) throw new Error("Failed to fetch shareholder profile");
//   return res.json();
// };
// ============================= end of logic and functions ============================

// =============================  main function  ============================
const ShareholderProfilePage = ({ params }) => {
  // State for shareholder data

  // Mock data for testing UI (replace with API later)

  // ================== State for shareholder data (main source of truth) ==================
  // ================== State for shareholder data (main source of truth) ==================
  const [data, setData] = useState({
    share: 20, // Percentage of shares owned
    profit: 6000000, // Total dividends received
    drawings: 1000000, // Total amount withdrawn(profit or capital)
    capital: 30000000, // Total investment

    totalInvestment: 30000000,
    dividends: 6000000, // total profit received

    transactions: [
      {
        all: [
          { date: "1403/03/01", type: "برداشت", amount: 1000000 },
          { date: "1403/02/10", type: "دریافت سود", amount: 6000000 },
          { date: "1402/01/15", type: "خرید سهم", amount: 30000000 },
          { date: "1403/03/01", type: "برداشت", amount: 1000000 },
          { date: "1403/02/10", type: "دریافت سود", amount: 6000000 },
        ],
      },
      {
        withdrawn: [
          { date: "1403/01", type: "برداشت", amount: 1000000 },
          { date: "1403/02", type: "برداشت", amount: 2000000 },
          { date: "1403/03", type: "برداشت", amount: 3000000 },
          { date: "1403/04", type: "برداشت", amount: 4000000 },
          { date: "1403/05", type: "برداشت", amount: 5000000 },
          { date: "1403/06", type: "برداشت", amount: 6000000 },
        ]
      },
      {
        profit: [
          { date: "1403/02", type: "دریافت سود", amount: 6000000 },
          { date: "1403/03", type: "دریافت سود", amount: 2000000 },
          { date: "1403/04", type: "دریافت سود", amount: 3000000 },
          { date: "1403/05", type: "دریافت سود", amount: 4000000 },
          { date: "1403/06", type: "دریافت سود", amount: 5000000 },
          { date: "1403/07", type: "دریافت سود", amount: 12000000 },
        ]
      },
      {
        increase_capital: [
          { date: "1402/01/15", type: "خرید سهم", amount: 30000000 },
        ],
      },
      {
        decrease_capital: [
          { date: "1403/03/01", type: "برداشت", amount: 1000000 },
        ],
      },
      {
        dividend_payment: [
          { date: "1403/02/10", type: "دریافت سود", amount: 6000000 },
        ],
      },
    ],
    information: [
      { label: "mobile", value: "09120000003" },
      { label: "status", value: "فعال" },
      { label: "id", value: 3 }, 
      { label: "name", value: "سارا " },
      { label: "state", value: "فعال" },
      { label: "phone", value: "09120000003" },
      { label: "province", value: "کابل" },
      { label: "district", value: "کابل" },
      { label: "name", value: "سارا" },
      { label: "last_name", value: "احمدی" },
    ],
  });

  // ================== State for profile (synced with data.information) ==================
  const [profile, setProfile] = useState(null); // Holds shareholder profile data
  const [loading, setLoading] = useState(true); // Loading state
  const [error, setError] = useState(null); // Error state

  // Sync profile with data.information whenever data changes
  React.useEffect(() => {
    setProfile(data);
  }, [data]);

  // Use mock data for now (simulate loading)
  React.useEffect(() => {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      setProfile(data);
      setLoading(false);
    }, 700); // Simulate network delay
  }, []); // Only run once on mount

  // Loading state UI
  if (loading) {
    return (
      <div className="flex flex-col gap-8 justify-center items-center  w-full p-8">
        <div className="w-full  justify-between items-center  flex">
          <div className="flex flex-col gap-3">
            <Skeleton.Avatar active size={64} shape="circle" className="mx-4" />
            <Skeleton
              active
              paragraph={{ rows: 2, width: [120, 180] }}
              title={{ width: 120 }}
            />
          </div>
          <Skeleton.Button size={30} />
        </div>
        <div className="w-full ">
          <Skeleton
            active
            size="large"
            style={{ width: "100%", marginBottom: 16 }}
          />
          <Skeleton
            active
            paragraph={{ rows: 2, width: [200, 300] }}
            title={false}
          />
        </div>
        <div className="w-full ">
          <Skeleton.Button
            active
            size="large"
            style={{ width: 120, marginBottom: 16 }}
          />
          <Skeleton
            active
            paragraph={{ rows: 1, width: [300, 400] }}
            title={false}
          />
        </div>
      </div>
    );
  }

  // Error state UI
  if (error) {
    return (
      <div className="flex justify-center items-center h-96">
        <Alert message="Error" description={error} type="error" showIcon />
      </div>
    );
  }

  // ACCA logic: Shareholder profile is key for tracking ownership, dividends, and capital structure in ERP. Helps ensure transparency and compliance.

  // Main UI
  return (
    <div className="shareholder-profile-page p-4">
      {/* Pass setData to Header so Switch works */}
      <Header profile={profile} setDate={setData} />
      <Divider></Divider>
      <Card profile={profile} />
      <Row gutter={[16, 16]} className="mt-4">
        <Col xs={24}>
          <Charts analytics={profile} />
        </Col>
      </Row>
      <Row className="mt-4">
        <Col xs={24}>
          <Table transactions={profile.transactions} />
        </Col>
      </Row>
    </div>
  );
};

export default ShareholderProfilePage;
