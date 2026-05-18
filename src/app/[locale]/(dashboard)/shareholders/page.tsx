// @ts-nocheck
"use client";
// @ts-nocheck
// Purpose: صفحه والد برای نمایش چارت سهام‌داران با اتصال به سرویس
import React, { useEffect, useState } from 'react';
import ShareholdersCharts from './components/chart';


import { getShareholdersCharts } from './services/chartService';

// import Add_new_shareholder from "./components/AddNewShareholderModal";
// import Card from "./components/cards";
// import Edit_shareholder from "./components/edit_shareholder";
import Header from "./components/header";
import Shareholder_table from "./components/shareholder_Table";
// import Chart from "./components/chart";
import KPI from "./components/KPI";
export default function shareholder() {
    // تعریف stateها برای داده‌های چارت و وضعیت
    const [barSeries, setBarSeries] = useState([]);
    const [barCategories, setBarCategories] = useState([]);
    const [pieSeries, setPieSeries] = useState([]);
    const [pieLabels, setPieLabels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      setLoading(true);
      getShareholdersCharts()
        .then(data => {
          setBarSeries(data.barSeries || []);
          setBarCategories(data.barCategories || []);
          setPieSeries(data.pieSeries || []);
          setPieLabels(data.pieLabels || []);
          setError(null);
        })
        .catch(err => {
          setError(err.message || 'خطا در دریافت اطلاعات');
        })
        .finally(() => setLoading(false));
    }, []);

    return (
    <div className="shareholder flex flex-col gap-4">
      <Header />

      <KPI />
      <ShareholdersCharts
        barSeries={barSeries}
        barCategories={barCategories}
        pieSeries={pieSeries}
        pieLabels={pieLabels}
        loading={loading}
        error={error}
      />

<Shareholder_table />
      {/* <Card />
      <Chart/> */}
    </div>
  );
}