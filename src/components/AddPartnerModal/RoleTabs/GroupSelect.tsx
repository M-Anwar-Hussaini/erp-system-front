// @ts-nocheck
"use client";
// @ts-nocheck

import { Select, Divider, Input, Button, Space } from "antd";
import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";

export default function GroupSelect({ value, onChange, placeholder }) {

    const [items, setItems] = useState([
        "Retail",
        "Wholesale",
        "VIP",
    ]);

    const [name, setName] = useState("");

    const addItem = (e) => {
        e.preventDefault();
        if (!name) return;

        setItems([...items, name]);
        setName("");
    };

    return (
        <Select
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            style={{ width: "100%" }}
            options={items.map((item) => ({
                label: item,
                value: item,
            }))}
            popupRender={(menu) => (
                <>
                    {menu}
                    <Divider style={{ margin: "8px 0" }} />
                    <div className={"flex gap-2 p-1"}>
                        <Input
                            placeholder="New group"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={addItem}
                        >
                            Add
                        </Button>
                    </div>
                </>
            )}
        />
    );
}