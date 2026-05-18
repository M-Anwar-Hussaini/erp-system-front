// @ts-nocheck
// modules/shareholders/services/chartService.js
// Purpose: Handles API calls for shareholder chart data (shares, transactions, balance)
// ACCA: Visual analytics for shareholder performance

// Get shares breakdown (pie chart)
export const getSharesData = async (shareholderId) => {
  // API: GET /api/shareholders/:id/shares
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/shares`)
    if (!res.ok) throw new Error('Failed to fetch shares data')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get transactions by month (bar chart)
export const getTransactionsData = async (shareholderId) => {
  // API: GET /api/shareholders/:id/transactions
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/transactions`)
    if (!res.ok) throw new Error('Failed to fetch transactions data')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get cumulative balance (line chart)
export const getBalanceData = async (shareholderId) => {
  // API: GET /api/shareholders/:id/balance
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/balance`)
    if (!res.ok) throw new Error('Failed to fetch balance data')
    return await res.json()
  } catch (err) {
    throw err
  }
}
// Purpose: سرویس API برای دریافت داده‌های چارت سهام‌داران
// تمام متدها: GET, POST, PUT, DELETE
// فقط منطق API، بدون UI

// آدرس فرضی: /api/shareholders/charts


// داده تستی برای توسعه فرانت‌اند
export async function getShareholdersCharts() {
  // GET: دریافت داده چارت (فعلاً تستی)
  // خروجی: { barSeries, barCategories, pieSeries, pieLabels }
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        // مقدار Bar Chart: سود تخصیص‌یافته به هر شریک
        barSeries: [
          { name: 'سود تخصیص‌یافته', data: [8000000, 12000000, 6000000] }
        ],
        barCategories: ['علی', 'رضا', 'سارا'],
        pieSeries: [30, 50, 20],
        pieLabels: ['علی', 'رضا', 'سارا']
      });
    }, 500); // شبیه‌سازی تاخیر شبکه
  });
}

export async function createShareholderChart(data) {
  // POST: ایجاد داده جدید
  try {
    const res = await fetch('/api/shareholders/charts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('خطا در ثبت داده');
    return await res.json();
  } catch (err) {
    throw err;
  }
}

export async function updateShareholderChart(id, data) {
  // PUT: ویرایش داده
  try {
    const res = await fetch(`/api/shareholders/charts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('خطا در ویرایش داده');
    return await res.json();
  } catch (err) {
    throw err;
  }
}

export async function deleteShareholderChart(id) {
  // DELETE: حذف داده
  try {
    const res = await fetch(`/api/shareholders/charts/${id}`, {
      method: 'DELETE' });
    if (!res.ok) throw new Error('خطا در حذف داده');
    return await res.json();
  } catch (err) {
    throw err;
  }
}
