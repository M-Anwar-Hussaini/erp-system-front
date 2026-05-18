// @ts-nocheck
import CustomerTab from "./CustomerTab";
import SupplierTab from "./SupplierTab";
import EmployeeTab from "./EmployeeTab";
import CommissionAgentTab from "./CommissionAgentTab";

export default function RoleTabs(roles) {
    return roles.map((role) => {
        switch (role) {
            case "customer":
                return {
                    key: "customer",
                    label: "Customer",
                    children: <CustomerTab />,
                };
            case "supplier":
                return {
                    key: "supplier",
                    label: "Supplier",
                    children: <SupplierTab />,
                };
            case "employee":
                return {
                    key: "employee",
                    label: "Employee",
                    children: <EmployeeTab />,
                };
            case "commission_agent":
                return {
                    key: "commission_agent",
                    label: "Commission Agent",
                    children: <CommissionAgentTab />,
                };
            default:
                return null;
        }
    });
}