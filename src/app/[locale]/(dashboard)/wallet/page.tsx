// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Table,
  Card,
  Space,
  Input,
  message,
  Button,
  Tabs,
  Tag,
  Row,
  Col,
  Modal,
} from "antd";
import { SwapOutlined } from "@ant-design/icons";
import { MdDetails } from "react-icons/md";

// Components
import AddNewWallet from "./components/addNewWallet";
import TransferModal from "./components/transferBtn";
import TransferTable from "./components/transferTable";

// ============================
// Sample Data
// ============================

const sampleWallets = [
  {
    id: 1,
    name: "Cash",
    type: "Cash",
    balance: 5000,
    currency: "USD",
    children: [
      { id: 11, name: "Petty Cash", balance: 500, currency: "AFN", parentId: 1 },
      { id: 12, name: "Office Cash", balance: 800, currency: "USD", parentId: 1 },
    ],
  },
  {
    id: 2,
    name: "Bank Account",
    type: "Bank",
    balance: 12000,
    currency: "USD",
    children: [
      { id: 21, name: "Savings", balance: 7000, currency: "USD", parentId: 2 },
    ],
  },
];

const sampleTransactions = [
  {
    id: 1,
    fromWallet: "Main Cash",
    toWallet: "Bank Account",
    amount: 1000,
    currency: "USD",
    date: "2026-03-01",
    note: "test",
    status: "Completed",
  },
  {
    id: 2,
    fromWallet: "Petty Cash",
    toWallet: "Savings",
    amount: 500,
    currency: "AFN",
    date: "2026-03-02",
    note: "Pending approval",
    status: "Pending",
  },
  {
    id: 3,
    fromWallet: "Office Cash",
    toWallet: "Bank Account",
    amount: 250,
    currency: "USD",
    date: "2026-03-03",
    note: "Rejected example",
    status: "Rejected",
  },
];

// ============================
// Currency Helpers
// ============================

const FX_RATES = { USD: 1, AFN: 0.014 };

const convertToBase = (amount, currency) => {
  const rate = FX_RATES[currency] || 1;
  return (amount || 0) * rate;
};

const formatCurrency = (val, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(val || 0);
  } catch {
    return `${currency} ${val}`;
  }
};

// ============================
// Main Component
// ============================

const CashBankPage = () => {
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("accounts");

  const flattenedWallets = useMemo(
    () =>
      wallets.flatMap((w) => [
        { ...w, isChild: false },
        ...(w.children || []).map((c) => ({
          ...c,
          isChild: true,
          parentId: w.id,
          parentName: w.name,
        })),
      ]),
    [wallets]
  );


  const [showAddWallet, setShowAddWallet] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showDetails, setShowDetails] = useState(null);

  const [search, setSearch] = useState("");

  // ============================
  // Fetch (simulate API)
  // ============================

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // simulate fetch
      await new Promise((res) => setTimeout(res, 300));
      setWallets(sampleWallets);
      setTransactions(sampleTransactions);

      // TODO: Replace with real backend API call
      // Example:
      // const response = await api.get('/wallets'); // Fetch wallets with children
      // const transactionsResponse = await api.get('/transactions'); // Fetch all transactions
      // setWallets(response.data);
      // setTransactions(transactionsResponse.data);
    } catch {
      message.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================
  // Aggregation
  // ============================

  const getAggregatedBalance = (wallet) => {
    let total = convertToBase(wallet.balance, wallet.currency);
    if (wallet.children && wallet.children.length) {
      wallet.children.forEach((c) => {
        total += convertToBase(c.balance, c.currency || wallet.currency);
      });
    }
    return total;
  };

  const totalBalance = useMemo(
    () => wallets.reduce((sum, w) => sum + getAggregatedBalance(w), 0),
    [wallets]
  );

  const cashTotal = useMemo(
    () =>
      wallets
        .filter((w) => w.type === "Cash")
        .reduce((sum, w) => sum + getAggregatedBalance(w), 0),
    [wallets]
  );

  const bankTotal = useMemo(
    () =>
      wallets
        .filter((w) => w.type === "Bank")
        .reduce((sum, w) => sum + getAggregatedBalance(w), 0),
    [wallets]
  );

  // ============================
  // Search
  // ============================

  const filteredWallets = useMemo(() => {
    if (!search) return wallets;

    const q = search.toLowerCase();

    return wallets.filter((w) => {
      const parentMatch = w.name?.toLowerCase().includes(q);

      const childMatch =
        w.children?.some((c) => c.name?.toLowerCase().includes(q)) || false;

      return parentMatch || childMatch;
    });
  }, [wallets, search]);

  // ============================
  // Columns
  // ============================

  const walletColumns = [
    {
      align: "center",
      title: "Account Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      align: "center",
      title: "Type",
      dataIndex: "type",
      filters: [
        { text: "Cash", value: "Cash" },
        { text: "Bank", value: "Bank" },
      ],
      onFilter: (value, record) => record.type === value,
      render: (type, record) => record.parentId ? <Tag>Child</Tag> : <Tag color={type === "Cash" ? "green" : "blue"}>{type}</Tag>,
    },
    {
      align: "center",
      title: "Currency",
      render: (_, record) => record.parentId ? <Tag>{record.currency || "USD"}</Tag> : null,
    },
    {
      align: "center",
      title: "Balance (Base USD)",
      render: (_, record) => record.parentId ? formatCurrency(record.balance, record.currency) : <span className="font-semibold">{formatCurrency(getAggregatedBalance(record), "USD")}</span>,
    },
    {
      align: "center",
      title: "Actions",
      render: (_, record) => record.parentId ? <Button size="small" onClick={() => setShowDetails(record)}>Details</Button> : null,
    },
  ];

  const childColumns = [
    { title: "Sub Account", dataIndex: "name", align: "center" },
    {
      title: "Currency",
      dataIndex: "currency",
      align: "center",
      render: (val) => <Tag>{val || "USD"}</Tag>,
    },
    {
      title: "Balance",
      dataIndex: "balance",
      align: "center",
      render: (val, r) => formatCurrency(val, r.currency),
    },
    {
      title: "Actions",
      align: "center",
      render: (_, record) => (
        <Button size="small" onClick={() => setShowDetails(record)}>
          <MdDetails /> Details
        </Button>
      ),
    },
  ];

  // ============================
  // Tabs
  // ============================

  const tabItems = [
    {
      key: "accounts",
      label: "Accounts",
      children: (
        <Table
          rowKey="id"
          size="small"
          bordered
          columns={walletColumns}
          dataSource={filteredWallets}
          loading={loading}
          pagination={{ pageSize: 8 }}
          expandable={{
            childrenColumnName: "children",
          }}
        />
      ),
    },
    {
      key: "transactions",
      label: "Transactions",
      children: <TransferTable transactions={transactions} loading={loading} />,
    },
  ];

  // ============================
  // Render
  // ============================

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={6}>
          <Card>
            <div>Total</div>
            <div className="text-xl font-bold">{formatCurrency(totalBalance)}</div>
          </Card>
        </Col>

        <Col xs={24} md={6}>
          <Card>
            <div>Cash</div>
            <div className="text-xl font-bold">{formatCurrency(cashTotal)}</div>
          </Card>
        </Col>

        <Col xs={24} md={6}>
          <Card>
            <div>Bank</div>
            <div className="text-xl font-bold">{formatCurrency(bankTotal)}</div>
          </Card>
        </Col>

        <Col xs={24} md={6}>
          <Card>
            <div>Transactions</div>
            <div className="text-xl font-bold">{transactions.length}</div>
          </Card>
        </Col>
      </Row>

      <div className="flex flex-col md:flex-row md:justify-between gap-4">
        <Input.Search
          placeholder="Search accounts..."
          allowClear
          onChange={(e) => setSearch(e.target.value)}
        />

        <Space>
          <Button type="primary" onClick={() => setShowAddWallet(true)}>
            Add Wallet
          </Button>

          <Button onClick={() => setShowTransfer(true)}>
            <SwapOutlined /> Transfer
          </Button>
        </Space>
      </div>

      <Tabs type="card" activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      <AddNewWallet
        open={showAddWallet}
        onClose={() => setShowAddWallet(false)}
        parentOptions={wallets}
        onAddWallet={(wallet) => {
          // اضافه کردن والد جدید
          setWallets((prev) => [...prev, { ...wallet, children: [] }]);

          // TODO: Optimistically update UI, then sync with backend
          // Example: await api.post('/wallets', wallet); then refetch or update state
        }}
      onAddChild={(child) => {
  setWallets((prev) =>
    prev.map((w) =>
      w.id === child.parentId
        ? { ...w, children: [...(w.children || []), child] }
        : w
    )
  );

  // TODO: Optimistically update UI, then sync with backend
  // Example: await api.post('/wallets/child', child); then refetch or update state
}}
        forceRender
      />

      <TransferModal
        open={showTransfer}
        wallets={flattenedWallets}
        onClose={() => setShowTransfer(false)}
        onSuccess={(transfer) => {
          message.success("Transfer successful");

          // 1) به لیست تراکنش‌ها اضافه کن
          setTransactions((prev) => [...prev, transfer]);

          // 2) مانده حساب‌ها را به‌روز کن (مبدا / مقصد) فقط اگر تراکنش تایید شده یا تکمیل شده باشد
          if (transfer.status === "Approved" || transfer.status === "Completed") {
            setWallets((prev) =>
              prev.map((parent) => {
                // parent wallet affect if root account
                let updatedParent = { ...parent };
                if (!transfer.fromParentId && parent.id === transfer.fromWalletId) {
                  updatedParent.balance = parent.balance - transfer.amount;
                }
                if (!transfer.toParentId && parent.id === transfer.toWalletId) {
                  updatedParent.balance = parent.balance + transfer.amount;
                }

                if (parent.children && parent.children.length) {
                  updatedParent.children = parent.children.map((child) => {
                    if (child.id === transfer.fromWalletId) {
                      return { ...child, balance: child.balance - transfer.amount };
                    }
                    if (child.id === transfer.toWalletId) {
                      return { ...child, balance: child.balance + transfer.amount };
                    }
                    return child;
                  });
                }

                return updatedParent;
              })
            );
          }

          // === در محیط واقعی، اینجا از backend data refresh انجام می‌شود ===
          // fetchData();
        }}
      />

      <Modal
        title={`Transactions for ${showDetails?.name}`}
        open={!!showDetails}
        onCancel={() => setShowDetails(null)}
        footer={null}
        width={800}
      >
        {showDetails && (
          <TransferTable
            transactions={transactions.filter(t => t.fromWallet === showDetails.name || t.toWallet === showDetails.name)}
            loading={false}
          />
        )}
      </Modal>
    </div>
  );
};

export default CashBankPage;