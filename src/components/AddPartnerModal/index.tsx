// @ts-nocheck
"use client";
// @ts-nocheck

import {Modal, Form, Button, Menu, Popconfirm} from "antd";
import {useState} from "react";
import BasicInfo from "./BasicInfo";
import InitialBalance from "./InitialBalance";
import RolesAndDetails from "./RolesAndDetails";

export default function AddPartnerModal({open, onClose}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [activeSection, setActiveSection] = useState("basic");
    const [sectionErrors, setSectionErrors] = useState({
        basic: false,
        balance: false,
        roles: false,
    });

    const sectionFieldMap = {
        basic: ['first_name', 'last_name', 'phone', 'currency'],
        balance: ['initial_balance', 'balance_type'],
        roles: ['roles'], // Additional role-specific fields will be checked dynamically
    };

    const updateSectionErrors = () => {
        const errors = form.getFieldsError();
        const newSectionErrors = {basic: false, balance: false, roles: false};

        errors.forEach(({name, errors: fieldErrors}) => {
            if (fieldErrors.length > 0) {
                const field = name[0];
                if (sectionFieldMap.basic.includes(field)) {
                    newSectionErrors.basic = true;
                } else if (sectionFieldMap.balance.includes(field)) {
                    newSectionErrors.balance = true;
                } else if (
                    field === 'roles' ||
                    field.startsWith('customer_') ||
                    field.startsWith('supplier_') ||
                    field.startsWith('employee_') ||
                    field.startsWith('commission_agent_')
                ) {
                    newSectionErrors.roles = true;
                }
            }
        });

        setSectionErrors(newSectionErrors);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);
            console.log(values);
            // form.resetFields();
            // onClose();
        } catch (e) {
            console.log(e)
        } finally {
            setLoading(false);
        }
    };

    const hasErrors = Object.values(sectionErrors).some(Boolean);

    const menuItems = [
        {
            key: "basic",
            label: "Basic Info",
            style: sectionErrors.basic ? {color: 'red'} : {},
        },
        {
            key: "balance",
            label: "Initial Balance",
            style: sectionErrors.balance ? {color: 'red'} : {},
        },
        {
            key: "roles",
            label: "Roles & Details",
            style: sectionErrors.roles ? {color: 'red'} : {},
        },
    ];

    const renderSection = () => (
        <div>
            <div style={{display: activeSection === 'basic' ? 'block' : 'none'}}>
                <BasicInfo/>
            </div>
            <div style={{display: activeSection === 'balance' ? 'block' : 'none'}}>
                <InitialBalance/>
            </div>
            <div style={{display: activeSection === 'roles' ? 'block' : 'none'}}>
                <RolesAndDetails/>
            </div>
        </div>
    );

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={1000}
            centered
            closable={false}
            styles={{
                header: {
                    borderBottom: "1px solid #f0f0f0",
                    marginBottom: "1rem",
                }
            }}
            title={<h1 className="pb-2 text-lg">Add New Partner</h1>}
        >
            <Form
                form={form}
                layout="vertical"
                onFieldsChange={updateSectionErrors}
            >
                <div style={{display: "flex", height: "600px"}}>
                    {/* Sidebar */}
                    <div style={{width: 220}}>
                        <Menu
                            className="h-full"
                            mode="inline"
                            selectedKeys={[activeSection]}
                            onClick={(e) => setActiveSection(e.key)}
                            items={menuItems}
                        />
                    </div>

                    {/* Right Side */}
                    <div style={{flex: 1, display: "flex", flexDirection: "column"}}>
                        {/* Scrollable Content */}
                        <div style={{flex: 1, overflowY: "auto", paddingLeft: "10px"}}>
                            {renderSection()}
                        </div>

                        {/* Fixed Footer */}
                        <div style={{
                            borderTop: "1px solid #f0f0f0",
                            padding: "16px 0 0 16px",
                            textAlign: "right",
                            background: "#fff",
                        }}>
                            <Popconfirm
                                title={"Are you sure? All changes will be lost."}
                                onConfirm={onClose}
                                okText="Yes"
                                cancelText="No"
                            >
                                <Button variant={"filled"} color={"danger"} style={{marginRight: 8}}>
                                    Cancel
                                </Button>
                            </Popconfirm>
                            <Button
                                type="primary"
                                loading={loading}
                                onClick={handleSubmit}
                                disabled={hasErrors}
                            >
                                Save Partner
                            </Button>
                        </div>
                    </div>
                </div>
            </Form>
        </Modal>
    );
}