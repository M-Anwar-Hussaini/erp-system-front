// @ts-nocheck
import {
    Button,
    Form,
    notification,
    Space,
    Modal,
    Steps,
} from "antd";
import {IoMdPrint} from "react-icons/io";
import {CheckCircleOutlined} from "@ant-design/icons";
import {useState, useEffect, useMemo} from "react";
import {computePaymentAllocation, validateAllocation} from "./paymentAllocation";
import TransactionFormStep from "./TransactionFormStep";
import AttachBillsStep from "./AttachBillsStep";
import {GrFormNextLink, GrFormPreviousLink} from "react-icons/gr";
import {FaCheck} from "react-icons/fa6";

const AddTransaction = ({customer, open, onClose}) => {
    const [api, contextHolder] = notification.useNotification();
    const [form] = Form.useForm();
    const [newBalance, setNewBalance] = useState(customer?.balance || 0);
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedBills, setSelectedBills] = useState([]);
    const [showSuccessNotification, setShowSuccessNotification] = useState(false);
    const [transactionAmount, setTransactionAmount] = useState(0);

    // Mock open bills data - replace with actual fetch
    const openBills = [
        {
            id: 1,
            billNumber: 'B001',
            customerName: customer?.name || 'John Doe',
            totalAmount: 100000,
            remainingAmount: 50000,
            date: '2026-03-01'
        },
        {
            id: 2,
            billNumber: 'B002',
            customerName: customer?.name || 'John Doe',
            totalAmount: 75000,
            remainingAmount: 25000,
            date: '2026-03-02'
        },
        {
            id: 3,
            billNumber: 'B003',
            customerName: customer?.name || 'John Doe',
            totalAmount: 200000,
            remainingAmount: 150000,
            date: '2026-03-03'
        },
        { id: 4, billNumber: 'B004', customerName: customer?.name || 'John Doe', totalAmount: 85000, remainingAmount: 42000, date: '2026-03-04' },
        { id: 5, billNumber: 'B005', customerName: customer?.name || 'John Doe', totalAmount: 120000, remainingAmount: 120000, date: '2026-03-05' },
        { id: 6, billNumber: 'B006', customerName: customer?.name || 'John Doe', totalAmount: 45000, remainingAmount: 18000, date: '2026-03-06' },
        { id: 7, billNumber: 'B007', customerName: customer?.name || 'John Doe', totalAmount: 180000, remainingAmount: 95000, date: '2026-03-07' },
        { id: 8, billNumber: 'B008', customerName: customer?.name || 'John Doe', totalAmount: 62000, remainingAmount: 31000, date: '2026-03-08' },
        { id: 9, billNumber: 'B009', customerName: customer?.name || 'John Doe', totalAmount: 95000, remainingAmount: 48000, date: '2026-03-09' },
        { id: 10, billNumber: 'B010', customerName: customer?.name || 'John Doe', totalAmount: 140000, remainingAmount: 70000, date: '2026-03-10' },
        { id: 11, billNumber: 'B011', customerName: customer?.name || 'John Doe', totalAmount: 55000, remainingAmount: 22000, date: '2026-03-11' },
        { id: 12, billNumber: 'B012', customerName: customer?.name || 'John Doe', totalAmount: 210000, remainingAmount: 105000, date: '2026-03-12' },
        { id: 13, billNumber: 'B013', customerName: customer?.name || 'John Doe', totalAmount: 78000, remainingAmount: 39000, date: '2026-03-13' },
        { id: 14, billNumber: 'B014', customerName: customer?.name || 'John Doe', totalAmount: 165000, remainingAmount: 82500, date: '2026-03-14' },
        { id: 15, billNumber: 'B015', customerName: customer?.name || 'John Doe', totalAmount: 43000, remainingAmount: 21500, date: '2026-03-15' },
        { id: 16, billNumber: 'B016', customerName: customer?.name || 'John Doe', totalAmount: 112000, remainingAmount: 56000, date: '2026-03-16' },
        { id: 17, billNumber: 'B017', customerName: customer?.name || 'John Doe', totalAmount: 89000, remainingAmount: 44500, date: '2026-03-17' },
        { id: 18, billNumber: 'B018', customerName: customer?.name || 'John Doe', totalAmount: 235000, remainingAmount: 118000, date: '2026-03-18' },
        { id: 19, billNumber: 'B019', customerName: customer?.name || 'John Doe', totalAmount: 67000, remainingAmount: 33500, date: '2026-03-19' },
        { id: 20, billNumber: 'B020', customerName: customer?.name || 'John Doe', totalAmount: 152000, remainingAmount: 76000, date: '2026-03-20' },
        { id: 21, billNumber: 'B021', customerName: customer?.name || 'John Doe', totalAmount: 38000, remainingAmount: 19000, date: '2026-03-21' },
        { id: 22, billNumber: 'B022', customerName: customer?.name || 'John Doe', totalAmount: 198000, remainingAmount: 99000, date: '2026-03-22' },
        { id: 23, billNumber: 'B023', customerName: customer?.name || 'John Doe', totalAmount: 71000, remainingAmount: 35500, date: '2026-03-23' },
        { id: 24, billNumber: 'B024', customerName: customer?.name || 'John Doe', totalAmount: 125000, remainingAmount: 62500, date: '2026-03-24' },
        { id: 25, billNumber: 'B025', customerName: customer?.name || 'John Doe', totalAmount: 92000, remainingAmount: 46000, date: '2026-03-25' },
        { id: 26, billNumber: 'B026', customerName: customer?.name || 'John Doe', totalAmount: 175000, remainingAmount: 87500, date: '2026-03-26' },
        { id: 27, billNumber: 'B027', customerName: customer?.name || 'John Doe', totalAmount: 54000, remainingAmount: 27000, date: '2026-03-27' },
        { id: 28, billNumber: 'B028', customerName: customer?.name || 'John Doe', totalAmount: 132000, remainingAmount: 66000, date: '2026-03-28' },
        { id: 29, billNumber: 'B029', customerName: customer?.name || 'John Doe', totalAmount: 88000, remainingAmount: 44000, date: '2026-03-29' },
        { id: 30, billNumber: 'B030', customerName: customer?.name || 'John Doe', totalAmount: 205000, remainingAmount: 102500, date: '2026-03-30' },
        { id: 31, billNumber: 'B031', customerName: customer?.name || 'John Doe', totalAmount: 48000, remainingAmount: 24000, date: '2026-03-31' },
        { id: 32, billNumber: 'B032', customerName: customer?.name || 'John Doe', totalAmount: 168000, remainingAmount: 84000, date: '2026-04-01' },
        { id: 33, billNumber: 'B033', customerName: customer?.name || 'John Doe', totalAmount: 76000, remainingAmount: 38000, date: '2026-04-02' },
    ];

    // Bills sorted by date (oldest first) for FIFO allocation
    const sortedBills = useMemo(
        () => [...openBills].sort((a, b) => (a.date || '').localeCompare(b.date || '', undefined, { numeric: true })),
        [openBills]
    );

    // Automatic sequential allocation when amount or selection changes
    const { allocations, linkedAmount, unallocatedAmount, isAdvance } = useMemo(
        () => computePaymentAllocation(transactionAmount, openBills, selectedBills),
        [transactionAmount, selectedBills, openBills]
    );

    const billColumns = [
        {title: 'Bill Number', dataIndex: 'billNumber', key: 'billNumber'},
        {title: 'Customer Name', dataIndex: 'customerName', key: 'customerName'},
        {
            title: 'Total Amount',
            dataIndex: 'totalAmount',
            key: 'totalAmount',
            render: (amount) => `${Number(amount).toLocaleString()} AFN`
        },
        {
            title: 'Remaining Amount',
            dataIndex: 'remainingAmount',
            key: 'remainingAmount',
            render: (amount) => `${Number(amount).toLocaleString()} AFN`
        },
        {title: 'Date', dataIndex: 'date', key: 'date'},
        {
            title: 'Linked Amount',
            key: 'linkedAmount',
            render: (_, record) => (allocations[record.id] ?? 0).toLocaleString() + ' AFN'
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                const isFullyAllocated = (allocations[record.id] ?? 0) >= record.remainingAmount;
                return isFullyAllocated ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px' }} /> : null;
            }
        },
    ];

    const steps = [
        {title: 'Transaction Details'},
        {title: 'Attach Bills'},
    ];

    // Watch for form field changes to update balance
    const amount = Form.useWatch('amount', form);
    const type = Form.useWatch('type', form);

    useEffect(() => {
        const currentBalance = customer?.balance || 0;
        const amountValue = Number(amount) || 0;

        // Only recalculate when on the first step so the value
        // stays stable on the second step.
        if (currentStep === 0) {
            if (type === 'credit') {
                setNewBalance(currentBalance + amountValue);
            } else if (type === 'debit') {
                setNewBalance(currentBalance - amountValue);
            } else {
                setNewBalance(currentBalance);
            }
            setTransactionAmount(amountValue);
        }
    }, [amount, type, customer?.balance, currentStep]);

    useEffect(() => {
        if (showSuccessNotification) {
            api.success({
                title: "Transaction",
                description: "Transaction added successfully",
                placement: "topRight",
                duration: 0,
                actions: (
                    <Space>
                        <Button size="small" onClick={() => {
                            api.destroy();
                            onClose();
                        }}>
                            OK
                        </Button>
                        <Button
                            type="primary"
                            size="small"
                            icon={<IoMdPrint/>}
                            onClick={() => {
                                api.destroy();
                                // Print logic
                                onClose();
                            }}
                        >
                            Print
                        </Button>
                    </Space>
                ),
            });
            setShowSuccessNotification(false);
        }
    }, [showSuccessNotification, api, onClose]);

    useEffect(() => {
        if (!open) {
            form.resetFields();
            setSelectedBills([]);
            setCurrentStep(0);
            setTransactionAmount(0);
            setNewBalance(customer?.balance || 0);
        }
    }, [open, customer?.balance, form]);

    const openNotification = () => {
        setShowSuccessNotification(true);
    };

    const handleSubmit = (values) => {
        const { valid, error } = validateAllocation(transactionAmount, allocations, openBills);
        if (!valid) {
            api.error({ message: 'Allocation error', description: error, placement: 'topRight' });
            return;
        }
        console.log("Customer:", customer);
        console.log("Transaction:", values);
        console.log("Selected Bills:", selectedBills);
        console.log("Allocations:", allocations);
        console.log("Unallocated (Advance):", unallocatedAmount);
        openNotification();
        form.resetFields();
        setSelectedBills([]);
        setCurrentStep(0);
        setTransactionAmount(0);
    };

    const next = () => {
        if (currentStep === 0) {
            form.validateFields().then(() => {
                setCurrentStep(1);
            }).catch(() => {
            });
        } else {
            setCurrentStep(currentStep + 1);
        }
    };

    const prev = () => {
        setCurrentStep(currentStep - 1);
    };

    const onStepChange = (step) => {
        // Prevent jumping to disabled steps
        if (step === 1 && type === 'debit') return;

        // Allow going back to previous steps
        if (step < currentStep) {
            setCurrentStep(step);
        } else if (step > currentStep) {
            // Only allow forward navigation if current step is valid
            if (currentStep === 0) {
                form.validateFields().then(() => {
                    setCurrentStep(step);
                }).catch(() => {
                });
            }
        }
    };

    const renderStepContent = () => {
        if (currentStep === 0) {
            return (
                <TransactionFormStep
                    customer={customer}
                    form={form}
                    newBalance={newBalance}
                    amount={amount}
                    type={type}
                    onFinish={handleSubmit}
                />
            );
        }

        if (currentStep === 1) {
            return (
                <AttachBillsStep
                    transactionAmount={transactionAmount}
                    linkedAmount={linkedAmount}
                    unallocatedAmount={unallocatedAmount}
                    isAdvance={isAdvance}
                    bills={sortedBills}
                    columns={billColumns}
                    selectedBills={selectedBills}
                    setSelectedBills={setSelectedBills}
                />
            );
        }

        return null;
    };

    return (
        <Modal
            closable={false}
            open={open}
            onCancel={onClose}
            footer={null}
            width={1000}
            destroyOnHidden
            styles={{
                body: {
                    height: 700,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column'
                }
            }}
        >
            {contextHolder}
            {/* Fixed Header */}
            <div style={{
                position: 'sticky',
                top: 0,
                background: 'white',
                zIndex: 10,
                paddingBottom: '16px',
                borderBottom: '1px solid #f0f0f0'
            }}>
                <div>
                    <Steps current={currentStep} items={steps} style={{padding: '5px 0 0px 0', display: "inline-flex"}}
                           size={"small"} onChange={onStepChange}/>
                </div>
            </div>

            {/* Scrollable Content */}
            <div style={{flex: 1, overflowY: 'auto'}}>
                {renderStepContent()}
            </div>

            {/* Fixed Footer */}
            <div style={{
                position: 'sticky',
                bottom: 0,
                background: 'white',
                zIndex: 10,
                paddingTop: '16px',
                borderTop: '1px solid #f0f0f0',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px'
            }}>
                <Button variant={"filled"} color={"danger"} onClick={onClose}>
                    Cancel
                </Button>
                {currentStep > 0 && (
                    <Button variant={"filled"} color={"primary"} onClick={prev}>
                        Previous
                        <GrFormPreviousLink />
                    </Button>
                )}
                {currentStep < steps.length - 1 && type !== 'debit' && (
                    <Button type="primary" onClick={next}>
                        Next
                        <GrFormNextLink size={16} />
                    </Button>
                )}
                {(currentStep === steps.length - 1 || (currentStep === 0 && type === 'debit')) && (
                    <Button type="primary" onClick={() => form.submit()}>
                        Add Transaction
                        <FaCheck />
                    </Button>
                )}
            </div>
        </Modal>
    );
};

export default AddTransaction;
