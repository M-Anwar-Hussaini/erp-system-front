// @ts-nocheck
'use client';
// @ts-nocheck

import React, {useState} from "react";
import {
    Button,
    Form,
    Input,
    Select,
    Switch,
    Table,
    Space,
    Dropdown,
    Popconfirm,
    Tag
} from "antd";

import {FaUser, FaUserEdit} from "react-icons/fa";
import {IoIosMore, IoMdPrint} from "react-icons/io";
import {IoPersonAdd} from "react-icons/io5";
import {MdAddToPhotos} from "react-icons/md";

import Link from "next/link";
import AddTransaction from "@/components/AddTransactionModal/AddTransaction";
import SupplierDetailsCards from "@/app/[locale]/(dashboard)/suppliers/components/SupplierDetailsCards";
import AddPartnerModal from "@/components/AddPartnerModal";

const {Option} = Select;

const provinces = [
    {label: "Kabul", value: "Kabul"},
    {label: "Herat", value: "Herat"},
    {label: "Balkh", value: "Balkh"},
    {label: "Kandahar", value: "Kandahar"},
    {label: "Nangarhar", value: "Nangarhar"},
    {label: "Ghazni", value: "Ghazni"},
    {label: "Badakhshan", value: "Badakhshan"},
    {label: "Paktia", value: "Paktia"},
    {label: "Kapisa", value: "Kapisa"},
    {label: "Parwan", value: "Parwan"},
    {label: "Badghis", value: "Badghis"},
    {label: "Farah", value: "Farah"},
    {label: "Helmand", value: "Helmand"},
    {label: "Jowzjan", value: "Jowzjan"},
    {label: "Samangan", value: "Samangan"},
    {label: "Baghlan", value: "Baghlan"},
    {label: "Takhar", value: "Takhar"},
    {label: "Kunar", value: "Kunar"},
    {label: "Nuristan", value: "Nuristan"},
    {label: "Paktika", value: "Paktika"},
    {label: "Urozgan", value: "Urozgan"},
    {label: "Zabul", value: "Zabul"},
    {label: "Sar-e Pol", value: "Sar-e Pol"},
    {label: "Ghor", value: "Ghor"},
    {label: "Daykundi", value: "Daykundi"},
    {label: "Panjshir", value: "Panjshir"},
    {label: "Khost", value: "Khost"},
    {label: "Logar", value: "Logar"},
    {label: "Wardak", value: "Wardak"},
    {label: "Nimruz", value: "Nimruz"},
    {label: "Kunduz", value: "Kunduz"},
    {label: "Faryab", value: "Faryab"},
    {label: "Maidan Wardak", value: "Maidan Wardak"}
];

const districts = [
    {label: "District 1", value: "District 1"},
    {label: "District 2", value: "District 2"},
    {label: "District 3", value: "District 3"},
];

const groups = [
    {label: "General", value: "General"},
    {label: "Wholesale", value: "Wholesale"},
    {label: "Retail", value: "Retail"},
];

const App = () => {

    const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [editingSupplier, setEditingSupplier] = useState(null);

    const [data, setData] = useState([
        {
            key: 1,
            name: "ABC Trading Company",
            group: "Wholesale",
            totalPayable: 150000,
            totalReceivable: 50000,
            province: "Kabul",
            district: "District 1",
            introducer: "Ahmad Reza",
            active: true
        },
        {
            key: 2,
            name: "XYZ Industries",
            group: "Retail",
            totalPayable: 75000,
            totalReceivable: 120000,
            province: "Herat",
            district: "District 2",
            introducer: "Mohammad Ali",
            active: true
        },
        {
            key: 3,
            name: "Global Suppliers",
            group: "General",
            totalPayable: 200000,
            totalReceivable: 80000,
            province: "Balkh",
            district: "District 3",
            introducer: "Hossein Reza",
            active: true
        },
        {
            key: 4,
            name: "Premium Goods",
            group: "Wholesale",
            totalPayable: 45000,
            totalReceivable: 95000,
            province: "Kabul",
            district: "District 1",
            introducer: "Ali Mohammad",
            active: false
        },
        {
            key: 5,
            name: "First Choice Trading",
            group: "Retail",
            totalPayable: 180000,
            totalReceivable: 60000,
            province: "Herat",
            district: "District 2",
            introducer: "Reza Karimi",
            active: true
        },
        {
            key: 6,
            name: "Metro Suppliers",
            group: "General",
            totalPayable: 90000,
            totalReceivable: 150000,
            province: "Balkh",
            district: "District 3",
            introducer: "Morteza Ahmadi",
            active: true
        },
        {
            key: 7,
            name: "United Traders",
            group: "Wholesale",
            totalPayable: 300000,
            totalReceivable: 120000,
            province: "Kabul",
            district: "District 1",
            introducer: "Karim Reza",
            active: true
        },
        {
            key: 8,
            name: "City Distributors",
            group: "Retail",
            totalPayable: 60000,
            totalReceivable: 110000,
            province: "Herat",
            district: "District 2",
            introducer: "Mojtaba Hosseini",
            active: false
        },
        {
            key: 9,
            name: "Royal Suppliers",
            group: "General",
            totalPayable: 220000,
            totalReceivable: 90000,
            province: "Balkh",
            district: "District 3",
            introducer: "Abbas Noori",
            active: true
        },
        {
            key: 10,
            name: "Eastern Trading",
            group: "Wholesale",
            totalPayable: 130000,
            totalReceivable: 70000,
            province: "Kabul",
            district: "District 1",
            introducer: "Qasem Rahimi",
            active: true
        },
    ]);

    const setSupplierActive = (supplierKey, active) => {
        setData((prev) =>
            prev.map((supplier) =>
                supplier.key === supplierKey ? {...supplier, active} : supplier
            )
        );
    };

    const columns = [
        {title: "Name", dataIndex: "name"},
        {title: "Group", dataIndex: "group"},
        {title: "Total Payable", dataIndex: "totalPayable"},
        {title: "Total Receivable", dataIndex: "totalReceivable"},
        {
            title: "Balance",
            render: (_, record) => {
                const balance = record.totalReceivable - record.totalPayable;
                const color = balance > 0 ? 'green' : balance < 0 ? 'red' : 'gray';
                return (
                    <Tag color={color}>
                        {balance.toLocaleString()} AFN
                    </Tag>
                );
            }
        },
        {title: "Province", dataIndex: "province"},
        {title: "District", dataIndex: "district"},
        {title: "Introducer", dataIndex: "introducer"},
        {
            title: "Status",
            width: 70,
            align: "center",
            render: (_, record) => (
                <Tag
                    color={record?.active ? "green" : "red"}
                >
                    {record?.active ? "Active" : "Inactive"}
                </Tag>
            )
        },
        {
            title: "Action",
            width: 100,
            align: "center",
            render: (_, record) => {


                const items = [
                    {
                        key: "profile",
                        label: (
                            <Link href={"/suppliers/details/" + record.key}>
                                <Space>
                                    <FaUser className={"text-blue-500"}/>
                                    <span>Profile</span>
                                </Space>
                            </Link>
                        ),
                    },
                    {
                        key: "edit",
                        label: (
                            <Space>
                                <FaUserEdit className={"text-blue-500"}/>
                                <span>Edit Supplier</span>
                            </Space>
                        ),
                        onClick: () => {
                            setEditingSupplier(record);
                            setIsAddPartnerOpen(true);
                        },
                    },
                    {
                        key: "addTransaction",
                        label: (
                            <Space>
                                <MdAddToPhotos className={"text-blue-500"}/>
                                <span>Add Transaction</span>
                            </Space>
                        ),
                        onClick: () => {
                            setSelectedSupplier(record);
                            setIsTransactionModalOpen(true);
                        },
                    },
                    {type: "divider"},
                    {
                        key: "active",
                        label: (
                            <div onClick={(event) => event.stopPropagation()}>
                                <Space>
                                    {record?.active ? (
                                        <Popconfirm
                                            title="Are you sure you want to deactivate this supplier?"
                                            okText="Deactivate"
                                            cancelText="Cancel"
                                            okButtonProps={{danger: true}}
                                            onConfirm={() => setSupplierActive(record.key, false)}
                                        >
                                            <Switch size="small" checked={record?.active}/>
                                        </Popconfirm>
                                    ) : (
                                        <Switch
                                            size="small"
                                            checked={record?.active}
                                            onChange={(checked) => {
                                                if (checked) {
                                                    setSupplierActive(record.key, true);
                                                }
                                            }}
                                        />
                                    )}
                                    <span>Active</span>
                                </Space>
                            </div>
                        ),
                    },
                ];

                return (
                    <div className={"flex items-center justify-center"}>
                        <Button size={"small"}>Add Transaction</Button>
                        <Dropdown
                            placement={"bottomRight"}
                            trigger={["click"]}
                            menu={{items}}
                        >
                            <Button type="text">
                                <IoIosMore/>
                            </Button>
                        </Dropdown>
                    </div>

                );
            },
        }
    ];

    return (
        <div className="flex flex-col gap-6 p-4">

            <SupplierDetailsCards
                transactions={12}
                bills={8}
                balance={245000}
                totalPurchases={1250000}
            />

            {/* Filters Section */}
            <div className="flex justify-between flex-wrap gap-3">

                <Form layout="inline">
                    <Form.Item>
                        <Input placeholder="Search by name" allowClear/>
                    </Form.Item>

                    <Form.Item>
                        <Select placeholder="Select Group" style={{width: 200}} allowClear>
                            {groups.map(g => (
                                <Option key={g.value} value={g.value}>
                                    {g.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Select placeholder="Select Province" style={{width: 200}} allowClear>
                            {provinces.map(p => (
                                <Option key={p.value} value={p.value}>
                                    {p.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Select placeholder="Select District" style={{width: 200}} allowClear>
                            {districts.map(d => (
                                <Option key={d.value} value={d.value}>
                                    {d.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Select placeholder="Select Introducer" style={{width: 200}} allowClear>
                            {data
                                .filter(supplier => supplier.introducer)
                                .map(supplier => supplier.introducer)
                                .filter((value, index, self) => self.indexOf(value) === index)
                                .map(introducer => (
                                    <Option key={introducer} value={introducer}>
                                        {introducer}
                                    </Option>
                                ))
                            }
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Select placeholder="Select Status" style={{width: 160}} allowClear>
                            <Option value="active">Active</Option>
                            <Option value="inactive">Inactive</Option>
                        </Select>
                    </Form.Item>
                </Form>

                <div className="flex gap-2">
                    <Button
                        type="primary"
                        icon={<IoPersonAdd/>}
                        onClick={() => setIsAddPartnerOpen(true)}
                    >
                        Add Supplier
                    </Button>

                    <Button icon={<IoMdPrint/>}>
                        Print
                    </Button>
                </div>
            </div>

            {/* Table */}
            <Table
                size="small"
                columns={columns}
                dataSource={data}
                rowKey="key"
                scroll={{x: 'max-content'}}
            />

            {/* Add Transaction Modal */}
            <AddTransaction
                supplier={selectedSupplier}
                open={isTransactionModalOpen}
                onClose={() => {
                    setIsTransactionModalOpen(false);
                    setSelectedSupplier(null);
                }}
                type="supplier"
            />

            {/* Add/Edit Supplier Modal */}
            <AddPartnerModal
                open={isAddPartnerOpen}
                onClose={() => {
                    setIsAddPartnerOpen(false);
                    setEditingSupplier(null);
                }}
                initialData={editingSupplier}
                type="supplier"
            />

        </div>
    );
};

export default App;