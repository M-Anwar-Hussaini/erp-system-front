// @ts-nocheck
'use client'
// @ts-nocheck

import {
    Table,
    Tag,
    Modal,
    Button,
    Form,
    Input,
    InputNumber
} from 'antd';
import {TbListDetails} from "react-icons/tb";
import {FaEdit} from "react-icons/fa";
import {useState} from "react";

/* ---------- INITIAL DATA ---------- */
const initialData = [
    {
        key: 1,
        date: '2026-01-01',
        billNumber: 'BL-1001',
        totalAmount: 1450,
        products: [
            {key: 1, product: 'Laptop', quantity: 1, price: 1000, total: 1000},
            {key: 2, product: 'Mouse', quantity: 2, price: 50, total: 100},
        ],
    },
    {
        key: 2,
        date: '2026-01-05',
        billNumber: 'BL-1002',
        totalAmount: 550,
        products: [
            {key: 1, product: 'Chair', quantity: 2, price: 150, total: 300},
        ],
    },
];

/* ---------- EDITABLE CELL FOR PRODUCTS ---------- */
const EditableCell = ({
                          editing,
                          dataIndex,
                          title,
                          record,
                          children,
                          ...restProps
                      }) => {

    const inputNode =
        dataIndex === 'quantity' || dataIndex === 'price'
            ? <InputNumber style={{width: '100%'}}/>
            : <Input/>;

    return (
        <td {...restProps}>
            {editing ? (
                <Form.Item
                    name={dataIndex}
                    style={{margin: 0}}
                    rules={[{required: true, message: `Enter ${title}`}]}>

                    {inputNode}

                </Form.Item>
            ) : (
                children
            )}
        </td>
    );
};

/* ---------- COMPONENT ---------- */
const PurchasesHistory = () => {

    const [data, setData] = useState(initialData);
    const [selectedBill, setSelectedBill] = useState(null);
    const [open, setOpen] = useState(false);

    const [form] = Form.useForm();
    const [editingKey, setEditingKey] = useState(null);

    const isEditing = (record) => record.key === editingKey;

    const openModal = (record) => {
        setSelectedBill(record);
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setSelectedBill(null);
        setEditingKey(null);
    };
    /* ---------- MAIN TABLE ---------- */
    const columns = [
        {title: 'Bill No', dataIndex: 'billNumber'},
        {title: 'Date', dataIndex: 'date'},
        {
            title: 'Total Amount',
            dataIndex: 'totalAmount',
            render: total => <Tag color="blue">${total}</Tag>
        },
        {
            title: 'Action',
            align: 'center',
            width: 80,
            render: (_, record) => (
                <span className={"flex justify-center gap-2"}>
                    <FaEdit
                        size={18}
                        className="text-blue-500 cursor-pointer hover:scale-110 duration-200"
                    />
                    <TbListDetails
                        size={18}
                        onClick={() => openModal(record)}
                        className="text-blue-500 cursor-pointer hover:scale-110 duration-200"
                    />

                </span>

            ),
        }
    ];

    /* ---------- PRODUCT TABLE COLUMNS ---------- */
    const productColumns = [
        {
            title: 'Product',
            dataIndex: 'product',
            editable: true,
        },
        {
            title: 'Qty',
            dataIndex: 'quantity',
            editable: true,
        },
        {
            title: 'Price',
            dataIndex: 'price',
            editable: true,
        },
        {
            title: 'Total',
            dataIndex: 'total',
        }
    ];

    const mergedProductColumns = productColumns.map(col => {
        if (!col.editable) return col;

        return {
            ...col,
            onCell: (record) => ({
                record,
                dataIndex: col.dataIndex,
                title: col.title,
                editing: isEditing(record),
            }),
        };
    });

    return (
        <div>
            <h2 className="text-lg font-bold mb-4">
                Customer Purchases History
            </h2>

            <Table
                size="small"
                columns={columns}
                dataSource={data}
                pagination={false}
            />

            <Modal
                open={open}
                onCancel={closeModal}
                footer={null}
                width={800}
                title={`Bill ${selectedBill?.billNumber}`}
            >
                {selectedBill && (
                    <>
                        <p><strong>Date:</strong> {selectedBill.date}</p>
                        <p className={"mb-3"}>
                            <strong>Total:</strong>
                            <Tag color="blue">${selectedBill.totalAmount}</Tag>
                        </p>

                        <Form form={form} component={false}>
                            <Table
                                components={{body: {cell: EditableCell}}}
                                dataSource={selectedBill.products}
                                columns={mergedProductColumns}
                                pagination={false}
                                rowClassName="editable-row"
                            />
                        </Form>

                        <div className="mt-4 text-right">
                            <Button type={"primary"} icon={<FaEdit/>}>
                                Edit Bill
                            </Button>
                        </div>
                    </>
                )}
            </Modal>
        </div>
    );
};

export default PurchasesHistory;