// @ts-nocheck
import React from "react";
import { Table, Popover } from "antd";

export default function FinancialSummary() {

const getHelpText = (record) => {
  const helpMap = {

    "بلانس شروع":
      "مانده انتقالی از دوره قبل.\nشامل صندوق و بانک.\nبرابر با بلانس ختم دوره قبلی.",

    "فروش نقدی":
      "فروشاتی که پول فوراً دریافت شده.\nجمع فاکتورهای نوع پرداخت نقد.\nفروش نسیه شامل نیست.",

    "دریافت از مشتریان":
      "وصول طلب‌های قبلی.\nجمع رسیدهای حساب دریافتنی.\nدرآمد جدید محسوب نمی‌شود.",

    "خرید نقدی":
      "پرداخت نقدی بابت خرید جنس یا مواد.\nجمع بیل‌های نقد.\nخرید نسیه شامل نیست.",

    "مصارف عملیاتی":
      "هزینه‌های جاری مانند کرایه و برق.\nجمع ووچرهای پرداخت‌شده از صندوق یا بانک.",

    "مزد تولید":
      "پرداخت به کارگران تولید.\nثبت‌شده در هزینه تولید.\nمستقیماً مرتبط با تولید.",

    "معاش کارمندان":
      "حقوق کارمندان اداری یا فروش.\nجمع پرداخت‌های ثبت‌شده در Salary.",

    "پرداخت قرض واقعی":
      "بازپرداخت بدهی یا قسط.\nکاهش Liability.\nهزینه محسوب نمی‌شود.",
      "مجموع ورودی‌ها":
  "جمع تمام آیتم‌های نقدی با ماهیت ورودی.\n(فروش نقدی + وصول مطالبات)\nفرمول: Sum(cash_in)",

"مجموع خروجی‌ها":
  "جمع تمام پرداخت‌های نقدی دوره.\n(خرید + مصارف + معاش + قرض)\nفرمول: Sum(cash_out)",

"نتیجه نهایی":
  "بلانس ختم دوره.\nفرمول: بلانس شروع + ورودی − خروجی\nاگر منفی باشد یعنی کسری نقدی.",
  };

  return helpMap[record.title] || "توضیح ثبت نشده.";
};

  const columns = [
    {
      title: "شرح",
      dataIndex: "title",
      key: "title",
      align: "center",
      render: (text, record) => (
       <Popover
  content={
    <div style={{ maxWidth: 260, whiteSpace: "pre-line" }}>
      {getHelpText(record)}
    </div>
  }
  placement="right"
  trigger="hover"
>
  <span style={{ cursor: "pointer" }}>{text}</span>
</Popover>
      ),
    },
    {
      title: "مبلغ (AFN)",
      dataIndex: "amount",
      key: "amount",
      align: "center",
      render: (value) => value.toLocaleString(),
    },
  ];

  const openingBalance = 10000000;

  const cashItems = [
    { key: 1, title: "بلانس شروع", amount: openingBalance },
    { key: 2, title: "فروش نقدی", amount: 25000000 },
    { key: 3, title: "دریافت از مشتریان", amount: 5000000 },
    { key: 4, title: "خرید نقدی", amount: 15000000 },
    { key: 5, title: "مصارف عملیاتی", amount: 8000000 },
    { key: 6, title: "مزد تولید", amount: 3000000 },
    { key: 7, title: "معاش کارمندان", amount: 7000000 },
    { key: 8, title: "پرداخت قرض واقعی", amount: 2000000 },
  ];

  const totalCashIn = cashItems
    .filter((i) => ["فروش نقدی", "دریافت از مشتریان"].includes(i.title))
    .reduce((sum, i) => sum + i.amount, 0);

  const totalCashOut = cashItems
    .filter((i) =>
      [
        "خرید نقدی",
        "مصارف عملیاتی",
        "مزد تولید",
        "معاش کارمندان",
        "پرداخت قرض واقعی",
      ].includes(i.title)
    )
    .reduce((sum, i) => sum + i.amount, 0);

  const closingBalance = openingBalance + totalCashIn - totalCashOut;

  return (
    <div className="w-80 min-w-80">
      <Table
        columns={columns}
        dataSource={cashItems}
        pagination={false}
        bordered
        size="small"
      summary={() => (
  <>
    <tr>
      <td style={{ textAlign: "center", fontWeight: 600 }}>
        <Popover
          content={
            <div style={{ maxWidth: 250, whiteSpace: "pre-line" }}>
              {getHelpText({ title: "مجموع ورودی‌ها" })}
            </div>
          }
        >
          <span style={{ cursor: "pointer" }}>مجموع ورودی‌ها</span>
        </Popover>
      </td>
      <td style={{ textAlign: "center", fontWeight: 600 }}>
        {totalCashIn.toLocaleString()}
      </td>
    </tr>

    <tr>
      <td style={{ textAlign: "center", fontWeight: 600 }}>
        <Popover
          content={
            <div style={{ maxWidth: 250, whiteSpace: "pre-line" }}>
              {getHelpText({ title: "مجموع خروجی‌ها" })}
            </div>
          }
        >
          <span style={{ cursor: "pointer" }}>مجموع خروجی‌ها</span>
        </Popover>
      </td>
      <td style={{ textAlign: "center", fontWeight: 600 }}>
        {totalCashOut.toLocaleString()}
      </td>
    </tr>

    <tr>
      <td style={{ textAlign: "center", fontWeight: 700 }}>
        <Popover
          content={
            <div style={{ maxWidth: 250, whiteSpace: "pre-line" }}>
              {getHelpText({ title: "نتیجه نهایی" })}
            </div>
          }
        >
          <span style={{ cursor: "pointer" }}>نتیجه نهایی</span>
        </Popover>
      </td>
      <td style={{ textAlign: "center", fontWeight: 700 }}>
        {closingBalance.toLocaleString()}
      </td>
    </tr>
  </>
)}
      />
    </div>
  );
}