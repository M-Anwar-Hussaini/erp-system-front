// @ts-nocheck
import {Card, Statistic} from "antd";
import React from "react";
import CountUp from "react-countup";
// CountUp is no longer needed since Statistic can handle formatting
import {FaExchangeAlt, FaFileInvoice, FaShoppingCart} from "react-icons/fa";
import {MdOutlineMoneyOff, MdOutlineAttachMoney} from "react-icons/md";

const CustomerDetailsCards = ({totalPayable, totalReceivable,  bills, totalPurchases}) => {
    
    const formatter = value => <CountUp end={value} separator="," />; // keep CountUp for custom formatting if desired
    return (
        <div>
            <div className="flex gap-4 w-full">
                <Card className="flex-1">
                    <div className="flex items-center gap-4">
                        <MdOutlineMoneyOff size={25} className="text-gray-500"/>
                        <div>
                            <Statistic
                                title="Total Payable"
                                value={totalPayable}
                                formatter={formatter}
                                style={{ fontWeight: 'bold', fontSize: '1rem' }}
                            />
                        </div>
                    </div>
                </Card>

                <Card className="flex-1">
                    <div className="flex items-center gap-4">
                        <MdOutlineAttachMoney size={28} className="text-gray-500"/>
                        <div>
                            <Statistic
                                title="Total Receivable"
                                value={totalReceivable}
                                formatter={formatter}
                                style={{ fontWeight: 'bold', fontSize: '1rem' }}
                            />
                        </div>
                    </div>
                </Card>

             

                <Card className="flex-1">
                    <div className="flex items-center gap-4">
                        <FaFileInvoice size={26} className="text-gray-500"/>
                        <div>
                            <Statistic
                                title="Bills"
                                value={bills}
                                formatter={formatter}
                                style={{ fontWeight: 'bold', fontSize: '1rem' }}
                            />
                        </div>
                    </div>
                </Card>

                <Card className="flex-1">
                    <div className="flex items-center gap-4">
                        <FaShoppingCart size={26} className="text-gray-500"/>
                        <div>
                            <Statistic
                                title="Total Purchases"
                                value={totalPurchases}
                                precision={2}
                                prefix="$"
                                formatter={formatter}
                                style={{ fontWeight: 'bold', fontSize: '1rem' }}
                            />
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default CustomerDetailsCards;