// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import { Card as AntCard, Statistic, Row, Col, Popover } from "antd";
import { DollarOutlined, InfoCircleOutlined } from "@ant-design/icons";
// FIFO calculation
const applyFIFO = (bills, currentStock) => {
  const totalPurchased = bills.reduce((s, b) => s + b.qty, 0);
  let totalSold = totalPurchased - currentStock;

  return bills.map((bill) => {
    let sold = 0;
    if (totalSold > 0) {
      sold = Math.min(bill.qty, totalSold);
      totalSold -= sold;
    }

    return {
      ...bill,
      soldQty: sold,
      remainingQty: bill.qty - sold,
      total: bill.qty * bill.unitPrice,
    };
  });
};
export default function ProductKPICards({ product }) {
  if (!product) return null;

  const totalValue = product.physicalQty * product.unitPrice;

  // Calculate stats
  const fifoBills = applyFIFO(product.bills, product.physicalQty);
  const totalPurchased = product.bills.reduce((sum, b) => sum + b.qty, 0);
  const totalSold = fifoBills.reduce((sum, b) => sum + b.soldQty, 0);
  const totalPurchaseValue = product.bills.reduce(
    (sum, b) => sum + b.qty * b.unitPrice,
    0,
  );
  const averagePurchasePrice = totalPurchased
    ? totalPurchaseValue / totalPurchased
    : 0;

  const salesValue = totalSold * averagePurchasePrice;
  const purchaseValue = totalPurchased * averagePurchasePrice;
  const averageSalePrice = totalSold ? salesValue / totalSold : 0;
  const profitLoss =
    totalValue - (totalPurchaseValue - totalSold * averagePurchasePrice);

  const profit = Math.max(0, profitLoss);
  const loss = Math.max(0, -profitLoss);

  const formatMoney = (value) =>
    typeof value === "number" ? value.toLocaleString("fa-AF") : value;

  return (
    <div>
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  موجودی فعلی{" "}
                  <Popover content="این نشان میدهد که چقدر موجودی فعلی داریم و چقدر ارزش دارد. اگر این عدد کمتر از حداقل موجودی باشد، ممکن است نیاز به سفارش مجدد داشته باشیم.">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={product.physicalQty}
              suffix={product.unit}
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  حداقل موجودی{" "}
                  <Popover content="این نشان میدهد که حداقل چقدر موجودی باید داشته باشیم. اگر موجودی فعلی کمتر از این مقدار باشد، ممکن است نیاز به سفارش مجدد داشته باشیم.">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={product.minQty}
              suffix={product.unit}
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  قیمت میانگین خرید{" "}
                  <Popover content="قیمت میانگین خرید به شما می‌گوید که هر واحد این محصول به طور متوسط چقدر خریده شده است.">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={formatMoney(averagePurchasePrice)}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  ارزش کل موجودی{" "}
                  <Popover content="ارزش کل موجودی برابر با تعداد موجودی ضرب در قیمت واحد است.">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={formatMoney(totalValue)}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
      </Row>
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  مقدار فروش{" "}
                  <Popover content="کل مبلغ فروش شده بر اساس قیمت میانگین خرید">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={salesValue}
              formatter={formatMoney}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  مقدار خرید{" "}
                  <Popover content="کل مبلغ خرید انجام شده برای این محصول">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={purchaseValue}
              formatter={formatMoney}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  مقدار مفاد{" "}
                  <Popover content="سود فعلی موجودی نسبت به قیمت خرید">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={profit}
              formatter={formatMoney}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
        <Col span={6}>
          <AntCard>
            <Statistic
              title={
                <span>
                  قیمت میانگین فروش{" "}
                  <Popover content="میانگین قیمت فروش هر واحد بر اساس مقدار فروخته‌شده">
                    <InfoCircleOutlined />
                  </Popover>
                </span>
              }
              value={formatMoney(averageSalePrice)}
              formatter={formatMoney}
              prefix={<DollarOutlined />}
              suffix="AFN"
            />
          </AntCard>
        </Col>
      </Row>
    </div>
  );
}
