// @ts-nocheck
import { Button, Select, Form, Input, notification, Space } from "antd";
import { IoMdPrint } from "react-icons/io";

const AddTransaction = () => {
    const [api, contextHolder] = notification.useNotification();

    const openNotification = () => {
        api.success({
            title: "Transaction",
            description: "Transaction added successfully",
            placement: "topRight",
            duration: 0, // خودکار بسته نشود
            actions: (
                <Space>
                    <Button
                        type="default"
                        size="small"
                        onClick={() => api.destroy()}
                    >
                        OK
                    </Button>
                    <Button
                        type="primary"
                        size="small"
                        icon={<IoMdPrint />}
                        onClick={() => {
                            api.destroy();
                            // اینجا منطق پرینت می‌آید
                        }}
                    >
                        Print
                    </Button>
                </Space>
            ),
        });
    };

    return (
        <div>
            {contextHolder}
            <Form layout={"inline"} style={{ display: "flex", padding: 10 }}>
                <Form.Item label={"Amount"}>
                    <Input
                        type="number"
                        min={1}
                        style={{ width: 200 }}
                        placeholder="Enter Amount"
                    />
                </Form.Item>
                <Form.Item
                    label={"Type"}
                    style={{ width: 200 }}
                    name="type"
                >
                    <Select placeholder="Select type">
                        <Select.Option value="debit">Debit</Select.Option>
                        <Select.Option value="credit">Credit</Select.Option>
                    </Select>
                </Form.Item>
                <Form.Item label={"Currency"} style={{ width: 210 }}>
                    <Select placeholder="Select Currency">
                        <Select.Option value="usd">Dollar</Select.Option>
                        <Select.Option value="afg">Afghani</Select.Option>
                    </Select>
                </Form.Item>
                <Form.Item label={"Vault"} style={{ width: 200 }}>
                    <Select placeholder="Select type">
                        <Select.Option value="debit">Debit</Select.Option>
                        <Select.Option value="credit">Credit</Select.Option>
                    </Select>
                </Form.Item>
                <Form.Item label={"Details"} style={{ flex: 1 }}>
                    <Input
                        type="text"
                        placeholder="Enter Details"
                    />
                </Form.Item>
                <Button
                    type={"primary"}
                    onClick={openNotification}
                >
                    Add
                </Button>
            </Form>
        </div>
    );
};

export default AddTransaction;
