// @ts-nocheck
'use client'
// @ts-nocheck

import {
    Avatar,
    Card,
    Descriptions,
    Tabs,
    Switch, Popconfirm, Tag
} from "antd";

import {
    FaUser,
    FaPhone,
    FaMapMarkerAlt,
    FaExchangeAlt,
    FaShoppingBag,
} from "react-icons/fa";

import TransactionsHistory from "@/app/[locale]/(dashboard)/customers/[id]/components/TransactionsHistory";
import PurchasesHistory from "@/app/[locale]/(dashboard)/customers/[id]/components/PurchasesHistory";
import CustomerDetailsCards from "@/app/[locale]/(dashboard)/customers/components/CustomerDetailsCards";
import React from "react";

/* ---------------- MOCK DATA ---------------- */

const customer = {
    name: "John Brown",
    phone: "+93 700 000 000",
    email: "john@mail.com",
    province: "Kabul",
    district: "District 10",
    group: "VIP",
    status: "Active",
    totalPayable: 20000,
    totalReceivable: 15000,
    transactions: 42,
    bills: 18,
    totalPurchases: 9850,
    registeredAt: "2025-06-10"
};
const balance = customer.totalReceivable - customer.totalPayable;
/* ---------------- COMPONENT ---------------- */
const CustomerDetailsPage = () => {

    return (
        <div className={"flex flex-col gap-3"}>

            {/* ---------- HEADER ---------- */}
            <Card>
                <div className="flex items-center gap-6">
                    <Avatar size={64} icon={<FaUser/>}/>
                    <div className="flex-1">
                        <div className={"flex items-center gap-4"}>
                            <h2 className="text-xl font-bold">{customer.name}</h2>
                            <Tag color={balance >= 0 ? "green" : "red"}>
                                {balance.toLocaleString()} AFN
                            </Tag>
                        </div>

                        <div className="flex gap-4 text-gray-500 mt-1">
                            <span className="flex items-center gap-1">
                                <FaPhone/> {customer.phone}
                            </span>
                            <span className="flex items-center gap-1">
                                <FaMapMarkerAlt/> {customer.province}
                            </span>
                        </div>
                    </div>
                    <Popconfirm title={"Are You Sure?"}>
                        <Switch/>
                    </Popconfirm>
                </div>
            </Card>

            {/* ---------- SUMMARY CARDS ---------- */}
            <CustomerDetailsCards
                transactions={customer.transactions}
                bills={customer.bills}
                balance={customer.balance}
                totalPurchases={customer.totalPurchases}
                totalReceivable={customer.totalReceivable}
                totalPayable={customer.totalPayable}
            />
            {/* ---------- CUSTOMER INFO ---------- */}
            <Card className="mb-6">
                <Descriptions title="Customer Information" column={4}>
                  
                    <Descriptions.Item label="Province">
                        {customer.province}
                    </Descriptions.Item>
                    <Descriptions.Item label="District">
                        {customer.district}
                    </Descriptions.Item>
                    <Descriptions.Item label="Group">
                        {customer.group}
                    </Descriptions.Item>
                    <Descriptions.Item label="Registered At">
                        {customer.registeredAt}
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            {/* ---------- TABS ---------- */}
            <Tabs
                items={[
                    {
                        key: '1',
                        label: (
                            <span className="flex items-center gap-2">
                                <FaExchangeAlt/> Transactions
                            </span>
                        ),
                        children: (
                            <TransactionsHistory/>
                        )
                    },
                    {
                        key: '2',
                        label: (
                            <span className="flex items-center gap-2">
                                <FaShoppingBag/> Purchase History
                            </span>
                        ),
                        children: (
                            <PurchasesHistory/>
                        )
                    }
                ]}
            />
        </div>
    );
};

export default CustomerDetailsPage;
