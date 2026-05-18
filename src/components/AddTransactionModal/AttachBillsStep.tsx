// @ts-nocheck
import {Card, Col, Row, Statistic, Table, Checkbox} from "antd";

const AttachBillsStep = ({
    transactionAmount,
    linkedAmount,
    unallocatedAmount,
    isAdvance,
    bills,
    columns,
    selectedBills,
    setSelectedBills,
    allocations,
}) => {
    const rowSelection = {
        type: 'checkbox',
        selectedRowKeys: selectedBills,
        onChange: (selectedRowKeys) => setSelectedBills(selectedRowKeys),
        renderCell: (checked, record) => {
            const isFullyAllocated = (allocations?.[record.id] || 0) >= record.remainingAmount;
            return (
                <Checkbox
                    checked={checked}
                    style={{ color: isFullyAllocated ? '#52c41a' : 'inherit' }}
                    onChange={(e) => {
                        const newSelected = e.target.checked
                            ? [...selectedBills, record.id]
                            : selectedBills.filter(id => id !== record.id);
                        setSelectedBills(newSelected);
                    }}
                />
            );
        },
    };

    return (
        <div className={"pt-3"}>
            <div style={{ marginBottom: '16px' }}>
                <Row style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: '16px'}}>
                    <Col>
                        <Card
                            variant="borderless"
                            style={{
                                background: '#f5f8ff',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic title="Amount Paying" value={transactionAmount} suffix="AFN" />
                        </Card>
                    </Col>
                    <Col>
                        <Card
                            variant="borderless"
                            style={{
                                background: '#f6ffed',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic title="Amount Linked" value={linkedAmount} suffix="AFN" />
                        </Card>
                    </Col>
                    <Col>
                        <Card
                            variant="borderless"
                            style={{
                                background: '#fff2f0',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={isAdvance ? "Unallocated" : "Unallocated Amount"}
                                value={unallocatedAmount}
                                suffix="AFN"
                            />
                        </Card>
                    </Col>
                </Row>
            </div>

            <Table
                dataSource={bills}
                columns={columns}
                rowKey="id"
                rowSelection={rowSelection}
                pagination={false}
            />
        </div>
    );
};

export default AttachBillsStep;
