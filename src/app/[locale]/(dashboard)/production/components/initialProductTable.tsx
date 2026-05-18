// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Switch,
  Tag,
  Popconfirm,
  Input,
  Card,
  Typography,
  Grid,
  Divider,
  ConfigProvider,
  Collapse,
  theme as antdTheme,
} from 'antd';
import { EditOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useAppTranslations } from '@/hooks/use-app-translations';
import EditInitialProduct from './edit_initial_product';
import AddNewProduct from './addNewProduct';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;
const { defaultAlgorithm, darkAlgorithm } = antdTheme;

export default function ProductTable() {
  const { t, darkmode } = useAppTranslations();
  const screens = useBreakpoint();

  const [mounted, setMounted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsMobile(!screens.md);
  }, [screens]);

  const [products, setProducts] = useState([
    {
      id: 1,
      productName: 'Cooking Oil',
      group: 'Food',
      quantity: 100,
      unit: 'Liter',
      costPrice: '$1.80',
      expireDate:"2 years /3 month",
      sellingPrice: '$2.50',
      isActive: true,
      stages: [
        {
          name: 'Mixing',
          items: [
            { material: 'Palm Oil', qty: 30, unit: 'kg' },
            { material: 'Additive', qty: 2, unit: 'kg' },
          ],
        },
        {
          name: 'Packaging',
          items: [{ material: 'Bottle', qty: 120, unit: 'pcs' }],
        },
      ],
    },
  ]);

  const [editingProduct, setEditingProduct] = useState(null);
  const [addingProduct, setAddingProduct] = useState(false);

  /* -------------------- actions -------------------- */
  const toggleStatus = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const handleSave = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    setEditingProduct(null);
  };

  const handleAddNew = (newProduct) => {
    const nextId =
      products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;

    setProducts((prev) => [
      ...prev,
      {
        id: nextId,
        isActive: true,
        ...newProduct,
        stages: newProduct.stages || [],
      },
    ]);
    setAddingProduct(false);
  };

  /* -------------------- column search -------------------- */
  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <Space orientation="vertical" className="p-2">
        <Input
          placeholder={`${t.search} ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={confirm}
        />
        <Space>
          <Button type="primary" size="small" onClick={confirm}>
            {t.search}
          </Button>
          <Button size="small" onClick={clearFilters}>
            {t.reset}
          </Button>
        </Space>
      </Space>
    ),
    filterIcon: () => <SearchOutlined />,
    onFilter: (value, record) =>
      record[dataIndex]?.toString().toLowerCase().includes(value.toLowerCase()),
  });

  /* -------------------- columns -------------------- */
  const columns = [
    { title: 'ID', dataIndex: 'id', align: 'center' },
    {
      title: t.productName,
      dataIndex: 'productName',
      align: 'center',
      ...getColumnSearchProps('productName'),
    },
    { title: t.group, dataIndex: 'group', align: 'center' },
    { title: t.unit, dataIndex: 'unit', align: 'center' },
    { title: t.expireDate, dataIndex: "expireDate", align: 'center' },
    { title: t.quantity, dataIndex: 'quantity', align: 'center' },
    { title: t.costPrice, dataIndex: 'costPrice', align: 'center' },
    { title: t.sellingPrice, dataIndex: 'sellingPrice', align: 'center' },
    {
      title: t.status,
      align: 'center',
      render: (_, record) => (
        <Tag color={record.isActive ? 'green' : 'red'}>
          {record.isActive ? t.active : t.Deactive}
        </Tag>
      ),
    },
    {
      title: t.actions,
      align: 'center',
      render: (_, record) => (
        <Space>
          <Popconfirm
            title={
              record.isActive ? t.confirmDeactivate : t.confirmActivate
            }
            onConfirm={() => toggleStatus(record.id)}
          >
            <Switch checked={record.isActive} />
          </Popconfirm>

          <Button
            type="link"
            icon={<EditOutlined />}
            disabled={!record.isActive}
            onClick={() => setEditingProduct(record)}
          >
            {t.edit}
          </Button>
        </Space>
      ),
    },
  ];

  if (!mounted) return null;

  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#2563eb', borderRadius: 12 },
      }}
    >
      <div className="p-4">
        <Title level={4} className="text-center mb-6">
          {t.initialProductTable}
        </Title>

        {/* DESKTOP */}
        {!isMobile && (
          <Table
            size="small"
            rowKey="id"
            columns={columns}
            dataSource={products}
            bordered
            pagination={{ pageSize: 10 }}
            expandable={{
              expandedRowRender: (record) => (
                <Collapse accordion>
                  {record.stages.map((stage, stageIndex) => (
                    <Collapse.Panel
                      key={stageIndex}
                      header={`${t.stage} ${stageIndex + 1}: ${stage.name}`}
                    >
                      <Table
                        size="small"
                        pagination={false}
                        bordered
                        columns={[
                          {
                            title: t.materialName,
                            dataIndex: 'material',
                            align: 'center',
                          },
                          {
                            title: t.quantity,
                            dataIndex: 'qty',
                            align: 'center',
                          },
                          {
                            title: t.unit,
                            dataIndex: 'unit',
                            align: 'center',
                          },
                          {
                            title: t.waste_percent,
                            dataIndex: 'waste_percent',
                            align: 'center',
                          },
                        ]}
                        dataSource={stage.items.map((item, i) => ({
                          key: i,
                          ...item,
                        }))}
                      />
                    </Collapse.Panel>
                  ))}
                </Collapse>
              ),
              rowExpandable: (record) =>
                Array.isArray(record.stages) && record.stages.length > 0,
            }}
          />
        )}

        {/* ADD BUTTON */}
        <Button
          type="dashed"
          block
          className="mt-6 border-dashed border-2 rounded-md"
          icon={<PlusOutlined />}
          onClick={() => setAddingProduct(true)}
        >
          {t.addNewProduct}
        </Button>

        {editingProduct && (
          <EditInitialProduct
            product={editingProduct}
            onClose={() => setEditingProduct(null)}
            onSave={handleSave}
          />
        )}

        {addingProduct && (
          <AddNewProduct
            onClose={() => setAddingProduct(false)}
            onSave={handleAddNew}
          />
        )}
      </div>
    </ConfigProvider>
  );
}
