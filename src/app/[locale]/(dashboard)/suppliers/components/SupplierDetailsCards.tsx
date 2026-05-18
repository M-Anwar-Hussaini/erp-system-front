// @ts-nocheck
import {Card} from "antd";
import React from "react";
import {FaExchangeAlt, FaFileInvoice, FaShoppingCart} from "react-icons/fa";
import {RiMoneyDollarCircleFill} from "react-icons/ri";

const SupplierDetailsCards = ({balance, transactions, bills, totalPurchases}) => {
    return (
        <div>
            <div className="grid grid-cols-4 gap-4">
                <Card>
                    <div className="flex items-center gap-4">
                        <RiMoneyDollarCircleFill size={28} className="text-blue-500"/>
                        <div>
                            <div className="text-gray-500">Total Balance</div>
                            <div className="font-bold text-lg">{balance}</div>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div className="flex items-center gap-4">
                        <FaExchangeAlt size={26} className="text-blue-500"/>
                        <div>
                            <div className="text-gray-500">Total Transactions</div>
                            <div className="font-bold text-lg">{transactions}</div>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div className="flex items-center gap-4">
                        <FaFileInvoice size={26} className="text-blue-500"/>
                        <div>
                            <div className="text-gray-500">Bills</div>
                            <div className="font-bold text-lg">{bills}</div>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div className="flex items-center gap-4">
                        <FaShoppingCart size={26} className="text-blue-500"/>
                        <div>
                            <div className="text-gray-500">Total Purchases</div>
                            <div className="font-bold text-lg">${totalPurchases}</div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SupplierDetailsCards;