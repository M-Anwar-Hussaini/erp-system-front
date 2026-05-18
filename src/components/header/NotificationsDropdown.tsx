// @ts-nocheck
'use client'
// @ts-nocheck

import { useState } from 'react'
import {
  Popover,
  List,
  Badge,
  Space,
  Typography,
  Divider,
  Button,
  theme,
} from 'antd'
import { MdNotificationsNone } from 'react-icons/md'
import { useRouter } from 'next/navigation'

const { Text } = Typography

export default function NotificationsDropdown() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { token } = theme.useToken()

  const [notifications, setNotifications] = useState(
    Array.from({ length: 18 }).map((_, index) => ({
      id: index + 1,
      title: `نوتیفیکیشن شماره ${index + 1}`,
      description: 'یک رویداد جدید در سیستم ثبت شده است',
      read: index > 3,
    }))
  )

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleItemClick = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    )
  }

  const handleViewAll = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    )
  }

  const content = (
    <div
      style={{
        width: 320,
        background: token.colorBgElevated,
        color: token.colorText,
      }}
    >
      {/* Header */}
      <Space
        style={{
          width: '100%',
          justifyContent: 'space-between',
        }}
      >
        <Text strong>Notifications</Text>
        <Button type="link" size="small" onClick={handleViewAll}>
          View all
        </Button>
      </Space>

      <Divider style={{ margin: '8px 0' }} />

      {/* Scroll Area */}
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        <List
          dataSource={notifications}
          renderItem={(item) => {
            const unreadBg = token.colorPrimaryBg
            const hoverBg = token.colorBgTextHover

            return (
              <List.Item
                onClick={() => handleItemClick(item.id)}
                style={{
                  padding: '10px 12px',
                  cursor: 'pointer',
                  background: item.read ? 'transparent' : unreadBg,
                  borderRadius: token.borderRadius,
                  marginBottom: 6,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = hoverBg)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = item.read
                    ? 'transparent'
                    : unreadBg)
                }
              >
                <div>
                  <Text strong={!item.read}>{item.title}</Text>
                  <div>
                    <Text
                      type="secondary"
                      style={{ fontSize: 12 }}
                    >
                      {item.description}
                    </Text>
                  </div>
                </div>
              </List.Item>
            )
          }}
        />
      </div>
    </div>
  )

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
    >
      <div style={{ cursor: 'pointer' }} className='relative top-3'>
        <Badge count={unreadCount} size="small" >
          <MdNotificationsNone
            style={{
              fontSize: 24,
              color: token.colorText,
            }}
          />
        </Badge>
      </div>
    </Popover>
  )
}
