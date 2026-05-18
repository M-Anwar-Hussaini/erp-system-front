// @ts-nocheck
import { useState, useMemo } from "react";
import dayjs from "dayjs";
import { Button } from "antd";

/* ================= MOCK DATA ================= */
const SALES = Array.from({ length: 20 }).map((_, i) => ({
  key: i + 1,
  invoice: `INV-${1000 + i}`,
  customer: ["Ali", "Sara", "John", "Mary"][i % 4],
  date: dayjs()
    .subtract(Math.floor(Math.random() * 30), "day")
    .format("YYYY-MM-DD"),
  returned: false,
  items: [
    { product: "Laptop", quantity: Math.floor(Math.random() * 3) + 1, returned: 0 },
    { product: "Phone", quantity: Math.floor(Math.random() * 5) + 1, returned: 0 },
    { product: "Tablet", quantity: Math.floor(Math.random() * 2) + 1, returned: 0 },
  ],
}));

export default function useReturnSaleService() {
  const [data, setData] = useState(SALES);

  const [filters, setFilters] = useState({
    search: "",
    range: [],
    status: undefined,
  });

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  /* ================= FILTER ================= */
  const filteredData = useMemo(() => {
    let result = [...data];

    if (filters.search) {
      result = result.filter(
        (i) =>
          i.invoice.toLowerCase().includes(filters.search.toLowerCase()) ||
          i.customer.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.range.length === 2) {
      result = result.filter((i) =>
        dayjs(i.date).isBetween(
          filters.range[0],
          filters.range[1],
          "day",
          "[]"
        )
      );
    }

    if (filters.status !== undefined) {
      result = result.filter((i) => i.returned === filters.status);
    }

    return result;
  }, [data, filters]);

  /* ================= ACTIONS ================= */
  const openDrawer = (record) => {
    setSelectedRecord(record);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedRecord(null);
  };

  const confirmReturn = (updatedRecord) => {
    setData((prev) =>
      prev.map((r) => (r.key === updatedRecord.key ? updatedRecord : r))
    );
    closeDrawer();
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Invoice", dataIndex: "invoice", align: "center" },
    { title: "Customer", dataIndex: "customer", align: "center" },
    { title: "Date", dataIndex: "date", align: "center" },
    {
      title: "Action",
      align: "center",
      render: (_, r) => (
        <Button
          danger
          type="primary"
          disabled={r.returned}
          onClick={() => openDrawer(r)}
        >
          Return
        </Button>
      ),
    },
  ];

  return {
    columns,
    filteredData,
    filters,
    setFilters,
    drawerVisible,
    selectedRecord,
    closeDrawer,
    confirmReturn,
  };
}
