// @ts-nocheck
'use client'
// @ts-nocheck

import {
    Avatar,
    Card,
    Descriptions,
    Tabs,
    Switch, Popconfirm
} from "antd";

import {
    FaUser,
    FaPhone,
    FaMapMarkerAlt,
    FaExchangeAlt,
    FaShoppingBag,
} from "react-icons/fa";

import TransactionsHistory from "@/app/[locale]/(dashboard)/suppliers/details/[id]/components/TransactionsHistory";
import PurchasesHistory from "@/app/[locale]/(dashboard)/suppliers/details/[id]/components/PurchasesHistory";
import SupplierDetailsCards from "@/app/[locale]/(dashboard)/suppliers/components/SupplierDetailsCards";
import React from "react";

/* ---------------- MOCK DATA ---------------- */

const supplier = {
    name: "John Brown",
    phone: "+93 700 000 000",
    email: "john@mail.com",
    province: "Kabul",
    district: "District 10",
    group: "VIP",
    status: "Active",
    balance: 1250,
    transactions: 42,
    bills: 18,
    totalPurchases: 9850,
    registeredAt: "2025-06-10"
};

/* ---------------- COMPONENT ---------------- */

const SupplierDetailsPage = () => {

    return (
        <div className={"flex flex-col gap-3"}>

            {/* ---------- HEADER ---------- */}
            <Card>
                <div className="flex items-center gap-6">
                    <Avatar size={64} icon={<FaUser/>}/>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold">{supplier.name}</h2>
                        <div className="flex gap-4 text-gray-500 mt-1">
                            <span className="flex items-center gap-1">
                                <FaPhone/> {supplier.phone}
                            </span>
                            <span className="flex items-center gap-1">
                                <FaMapMarkerAlt/> {supplier.province}
                            </span>
                        </div>
                    </div>
                    <Popconfirm title={"Are You Sure?"}>
                        <Switch/>
                    </Popconfirm>
                </div>
            </Card>

            {/* ---------- SUMMARY CARDS ---------- */}
            <SupplierDetailsCards
                transactions={supplier.transactions}
                bills={supplier.bills}
                balance={supplier.balance}
                totalPurchases={supplier.totalPurchases}
            />
            {/* ---------- supplier INFO ---------- */}
            <Card className="mb-6">
                <Descriptions title="Supplier Information" column={3}>
                    <Descriptions.Item label="Email">
                        {supplier.email}
                    </Descriptions.Item>
                    <Descriptions.Item label="Province">
                        {supplier.province}
                    </Descriptions.Item>
                    <Descriptions.Item label="District">
                        {supplier.district}
                    </Descriptions.Item>
                    <Descriptions.Item label="Group">
                        {supplier.group}
                    </Descriptions.Item>
                    <Descriptions.Item label="Registered At">
                        {supplier.registeredAt}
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

export default SupplierDetailsPage;
