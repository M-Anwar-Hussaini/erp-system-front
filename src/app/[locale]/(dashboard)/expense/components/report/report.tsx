// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import ExpenseChart from "../expenseChart";
import ExpenseFilterPanel from "../fillter";
import ExpensesTable from "../expensesTable";
import ExpenseProfileTable from "../expensesProfile";

import ExpenseProfilePieChart from "../ExpensesProfilePieChart";
import { Col, Row } from "antd";

const Expenses_report = () => {
  return (
    <div className="p-0">
      <ExpenseFilterPanel />

      <ExpenseProfileTable />
          <Row gutter={
              12
      }>
              <Col xs={24} md={16} >

        <ExpenseChart />
              </Col>
              <Col xs={24} md={8} >
        <ExpenseProfilePieChart />
              </Col>
      </Row>

      {/* expenses table */}
      <ExpensesTable />
    </div>
  );
};

export default Expenses_report;
