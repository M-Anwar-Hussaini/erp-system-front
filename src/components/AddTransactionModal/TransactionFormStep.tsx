// @ts-nocheck
import {Card, Col, Divider, Form, Input, Row, Select} from "antd";

const TransactionFormStep = ({
                                 customer, form, newBalance, amount, type, onFinish,
                             }) => {
    return (
        <div style={{display: 'flex', height: '100%'}}>
            {/* Fixed Left Sidebar - Customer Details */}
            <div style={{
                position: 'sticky', top: 0, height: 'fit-content', maxHeight: '100%', overflowY: 'auto', flex: '0 0 300px'
            }}>
                <Card variant={"borderless"}>
                    {/* Customer Header */}
                    <div style={{marginBottom: '14px'}}>
                        <h3 style={{fontSize: '18px', fontWeight: '600', margin: '0'}}>
                            {customer?.name || "John Doe"}
                        </h3>
                        <p style={{color: '#666', margin: '4px 0 0'}}>
                            Customer ID: {customer?.code || "CUST-001"}
                        </p>
                    </div>

                    {/* Current Balance */}
                    <div style={{
                        background: '#f5f8ff', padding: '12px 20px', borderRadius: '8px', marginBottom: '16px'
                    }}>
                        <div style={{fontSize: '14px', color: '#666', marginBottom: '8px'}}>
                            Current Balance
                        </div>
                        <div style={{fontSize: '28px', fontWeight: '600', color: '#1677ff'}}>
                            {(customer?.balance || 0).toLocaleString()} AFN
                        </div>
                        <div style={{fontSize: '13px', color: '#999', marginTop: '8px'}}>
                            Last updated: 2026-03-05
                        </div>
                    </div>

                    {/* Balance After Transaction - Auto-updating */}
                    <div style={{
                        background: newBalance < 0 ? '#fff2f0' : '#f6ffed',
                        padding: '12px 20px',
                        borderRadius: '8px',
                        marginBottom: '24px'
                    }}>
                        <div style={{fontSize: '14px', color: '#666', marginBottom: '8px'}}>
                            Balance After Transaction
                        </div>
                        <div style={{
                            fontSize: '22px', fontWeight: '600', color: newBalance < 0 ? '#f5222d' : '#52c41a'
                        }}>
                            {newBalance.toLocaleString()} AFN
                        </div>
                        {amount > 0 && type && (<div style={{fontSize: '13px', color: '#999', marginTop: '8px'}}>
                            Change: {type === 'credit' ? '+' : '-'}
                            {Number(amount).toLocaleString()} AFN
                        </div>)}
                    </div>

                    {/* Recent Transactions */}
                    <Divider style={{margin: '16px 0'}}/>
                    <h4 style={{fontSize: '15px', fontWeight: '600', margin: '0 0 12px 0'}}>
                        Recent Transactions
                    </h4>
                    <div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '8px 0',
                            borderBottom: '1px solid #f0f0f0'
                        }}>
                            <span style={{color: '#666'}}>2026-03-05</span>
                            <span style={{color: '#52c41a'}}>+50,000 AFN</span>
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '8px 0',
                            borderBottom: '1px solid #f0f0f0'
                        }}>
                            <span style={{color: '#666'}}>2026-03-04</span>
                            <span style={{color: '#f5222d'}}>-25,000 AFN</span>
                        </div>
                        <div style={{
                            display: 'flex', justifyContent: 'space-between', padding: '8px 0'
                        }}>
                            <span style={{color: '#666'}}>2026-03-03</span>
                            <span style={{color: '#52c41a'}}>+100,000 AFN</span>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Scrollable Right Side - Transaction Form */}
            <div style={{flex: 1, overflowY: 'auto'}}>
                <Card
                    variant={"borderless"}
                    style={{
                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)', borderRadius: '12px'
                    }}
                >
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        initialValues={{
                            type: 'credit', currency: 'afn', vault: 'main', paymentMethod: 'cash'
                        }}
                    >
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    label="Amount"
                                    name="amount"
                                    rules={[{required: true, message: 'Please enter amount'}]}
                                >
                                    <Input
                                        type="number"
                                        min={1}
                                        placeholder="Enter amount"
                                        size="large"
                                    />
                                </Form.Item>
                            </Col>

                            <Col span={12}>
                                <Form.Item
                                    label="Transaction Type"
                                    name="type"
                                    rules={[{required: true, message: 'Please select transaction type'}]}
                                >
                                    <Select
                                        placeholder="Select type"
                                        size="large"
                                    >
                                        <Select.Option value="debit">Debit (Withdraw)</Select.Option>
                                        <Select.Option value="credit">Credit (Deposit)</Select.Option>
                                    </Select>
                                </Form.Item>
                            </Col>

                            <Col span={12}>
                                <Form.Item
                                    label="Currency"
                                    name="currency"
                                    rules={[{required: true, message: 'Please select currency'}]}
                                >
                                    <Select placeholder="Select currency" size="large">
                                        <Select.Option value="usd">USD ($)</Select.Option>
                                        <Select.Option value="afn">AFN (؋)</Select.Option>
                                    </Select>
                                </Form.Item>
                            </Col>

                            <Col span={12}>
                                <Form.Item
                                    label="Vault"
                                    name="vault"
                                    rules={[{required: true, message: 'Please select vault'}]}
                                >
                                    <Select placeholder="Select vault" size="large">
                                        <Select.Option value="main">Main Vault</Select.Option>
                                        <Select.Option value="safe">Safe</Select.Option>
                                    </Select>
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <Form.Item
                                    label="Payment Method"
                                    name="paymentMethod"
                                >
                                    <Select placeholder="Select payment method" size="large">
                                        <Select.Option value="cash">Cash</Select.Option>
                                        <Select.Option value="card">Bank Card</Select.Option>
                                        <Select.Option value="check">Check</Select.Option>
                                        <Select.Option value="transfer">Bank Transfer</Select.Option>
                                    </Select>
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <Form.Item
                                    label="Details"
                                    name="details"
                                >
                                    <Input.TextArea
                                        rows={4}
                                        placeholder="Enter transaction details..."
                                        size="large"
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Card>
            </div>
        </div>);
};

export default TransactionFormStep;
