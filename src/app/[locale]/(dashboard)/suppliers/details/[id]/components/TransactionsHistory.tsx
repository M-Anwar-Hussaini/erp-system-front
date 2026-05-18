// @ts-nocheck
'use client'
// @ts-nocheck

import {Table, Tag, Form, Input, InputNumber, Select, Button} from 'antd';
import {FaEdit} from "react-icons/fa";
import {useState} from "react";

/* ---------- INITIAL DATA ---------- */
const initialData = [
    {
        key: 1,
        date: '2026-01-01',
        amount: 500,
        type: 'debit',
        currency: 'USD',
        vault: 'Cash',
        details: 'Payment for service'
    },
    {
        key: 2,
        date: '2026-01-05',
        amount: 200,
        type: 'credit',
        currency: 'USD',
        vault: 'Bank',
        details: 'Refund received'
    },
    {
        key: 3,
        date: '2026-01-10',
        amount: 300,
        type: 'debit',
        currency: 'AFG',
        vault: 'Cash',
        details: 'Purchase of materials'
    },
];

/* ---------- EDITABLE CELL ---------- */
const EditableCell = ({
                          editing,
                          dataIndex,
                          title,
                          inputType,
                          record,
                          children,
                          ...restProps
                      }) => {

    let inputNode;

    switch (inputType) {
        case 'number':
            inputNode = <InputNumber style={{width: '100%'}} />;
            break;
        case 'select':
            inputNode = (
                <Select>
                    <Select.Option value="debit">Debit</Select.Option>
                    <Select.Option value="credit">Credit</Select.Option>
                </Select>
            );
            break;
        default:
            inputNode = <Input />;
    }

    return (
        <td {...restProps}>
            {editing ? (
                <Form.Item
                    name={dataIndex}
                    style={{margin: 0}}
                    rules={[{required: true, message: `Please input ${title}!`}]}
                >
                    {inputNode}
                </Form.Item>
            ) : (
                children
            )}
        </td>
    );
};

/* ---------- COMPONENT ---------- */
const TransactionsHistory = () => {

    const [form] = Form.useForm();
    const [data, setData] = useState(initialData);
    const [editingKey, setEditingKey] = useState(null);

    const isEditing = (record) => record.key === editingKey;

    const edit = (record) => {
        form.setFieldsValue({...record});
        setEditingKey(record.key);
    };

    const cancel = () => {
        setEditingKey(null);
    };

    const save = async (key) => {
        try {
            const row = await form.validateFields();
            const newData = [...data];
            const index = newData.findIndex(item => key === item.key);

            if (index > -1) {
                newData[index] = {...newData[index], ...row};
                setData(newData);
                setEditingKey(null);
            }
        } catch (err) {
            console.log('Validation Failed:', err);
        }
    };

    /* ---------- COLUMNS ---------- */
    const columns = [
        {
            title: 'Date',
            dataIndex: 'date',
            editable: true,
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            editable: true,
            render: (value) => value,
        },
        {
            title: 'Type',
            dataIndex: 'type',
            editable: true,
            render: (type) => (
                <Tag color={type === 'debit' ? 'red' : 'green'}>
                    {type.toUpperCase()}
                </Tag>
            )
        },
        {
            title: 'Currency',
            dataIndex: 'currency',
            editable: true,
        },
        {
            title: 'Vault',
            dataIndex: 'vault',
            editable: true,
        },
        {
            title: 'Details',
            dataIndex: 'details',
            editable: true,
        },
        {
            title: 'Action',
            align: 'center',
            width: 150,
            render: (_, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <span className="flex gap-2 justify-center">
                        <a onClick={() => save(record.key)}><Button size={"small"} type={"primary"}>Save</Button></a>
                        <a onClick={cancel}><Button size={"small"} type={"dashed"}>Cancel</Button></a>
                    </span>
                ) : (
                    <div className="flex gap-3 justify-center">
                        <FaEdit
                            onClick={() => edit(record)}
                            className="text-blue-500 cursor-pointer hover:scale-110 duration-200"
                        />
                    </div>
                );
            }
        }
    ];

    /* ---------- MERGED COLUMNS ---------- */
    const mergedColumns = columns.map(col => {
        if (!col.editable) return col;

        let inputType = 'text';
        if (col.dataIndex === 'amount') inputType = 'number';
        if (col.dataIndex === 'type') inputType = 'select';

        return {
            ...col,
            onCell: (record) => ({
                record,
                inputType,
                dataIndex: col.dataIndex,
                title: col.title,
                editing: isEditing(record),
            }),
        };
    });

    return (
        <div>
            <h2 className="text-lg font-bold mb-4">
                Customer Transactions History
            </h2>

            <Form form={form} component={false}>
                <Table
                    size="small"
                    components={{
                        body: {
                            cell: EditableCell,
                        },
                    }}
                    columns={mergedColumns}
                    dataSource={data}
                    rowClassName="editable-row"
                    pagination={false}
                    scroll={{x: 'max-content'}}
                />
            </Form>
        </div>
    );
};

export default TransactionsHistory;