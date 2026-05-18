// @ts-nocheck
'use client'
// @ts-nocheck

import { Layout, theme } from 'antd'

const { Content } = Layout

export default function AppContent({ children }) {
    const { token } = theme.useToken()

    return (
        <Content
            style={{
                
                margin: 20,
                marginTop:20,
                padding: 14,
                background: token.colorBgContainer,
                borderRadius: token.borderRadiusLG,
            }}
        >
            {children}
        </Content>
    )
}
