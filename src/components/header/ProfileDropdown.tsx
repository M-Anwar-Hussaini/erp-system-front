// @ts-nocheck
'use client'
// @ts-nocheck

import { useState } from 'react'
import {
  Popover,
  Avatar,
  Space,
  Typography,
  Divider,
  Button,
  Switch,
  Select,
  theme,
} from 'antd'
import {
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  BulbOutlined,
  GlobalOutlined,
  QuestionCircleOutlined,
  CheckOutlined,
  SunOutlined,
  MoonOutlined,
  ReconciliationFilled,
  ReconciliationOutlined,
} from '@ant-design/icons'
import { useAppTranslations } from '@/hooks/use-app-translations'
import { useRouter, usePathname } from 'next/navigation'
import { useLocale } from 'next-intl'
const { Text } = Typography
const { Option } = Select
import { useDispatch } from "react-redux";
import { setIsOpenChooseProduct } from "@/store/slices/sellSlice"
import { Logs, LogsIcon } from 'lucide-react'
export default function ProfileDropdown() {
  const { toggledarkmode, lang, darkmode, t } = useAppTranslations()
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const [open, setOpen] = useState(false)

  const switchLocale = (newLocale: string) => {
    const segments = pathname.split("/")
    segments[1] = newLocale
    router.replace(segments.join("/") || `/${newLocale}`)
  }



const dispatch = useDispatch();

const handleSetIsOpenChooseProduct = () => {
  dispatch(setIsOpenChooseProduct(false));
};



  const { token } = theme.useToken()

  const user = {
    name: 'Hussain',
    email: 'hussain@example.com',
    role: 'admin',
  }

  const handleLogout = () => {
    console.log('logout')
  }

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      content={
        <div
          style={{
            width: 240,
            zIndex:900,
            padding: 6,
            background: token.colorBgElevated,
            color: token.colorText,
          }}
        >
          {/* User Info */}
          <Space align="center" size={12} style={{ marginBottom: 6 }}>
            <Avatar
              size={36}
              style={{
                backgroundColor: token.colorPrimaryBg,
                color: token.colorPrimary,
              }}
              icon={<UserOutlined />}
            />
            <div>
              <Text strong>{user.name}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {user.email} | {t.profile.role[user.role]}
              </Text>
            </div>
          </Space>

          <Divider style={{ margin: '10px 0' }} />

          {/* Navigation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[

              { label: t.profile.menu.settings, icon: <SettingOutlined />, path: '/settings' },
              { label: t.profile.menu.help, icon: <QuestionCircleOutlined />, path: '/help' },

            ].map(({ label, icon, path }) => (
              <button
                key={path}
                onClick={() => {
                  if (path === '/settings') {
                    router.push(`/${locale}/setting`)
                  } else {
                    router.push(`/${locale}`)
                  }
                }}
                className='flex gap-3 items-center w-full text-left px-2 py-1 rounded hover:bg-gray-100'
                style={{
                  textAlign: 'left',
                  padding: '6px 8px',
                  borderRadius: token.borderRadiusSM,
                  background: 'transparent',
                  color: token.colorText,
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = token.colorBgTextHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = 'transparent')
                }
              >
                {icon} <span style={{ marginLeft: 6 }}>{label}</span>
              </button>
            ))}
          </div>

          <Divider style={{ margin: '10px 0' }} />

          {/* Language */}
          <Select
            value={lang}
            style={{ width: '100%', marginBottom: 10 }}
            onChange={(value) => {
              switchLocale(value)
              setOpen(false)
            }}
            suffixIcon={<GlobalOutlined />}
          >
            <Option value="en">{t.profile.language.en}</Option>
            <Option value="fa">{t.profile.language.fa}</Option>
          </Select>

          {/* Dark Mode */}
          <Space
            align="center"
            style={{
              justifyContent: 'space-between',
              width: '100%',
              padding: '6px 10px',
              background: token.colorBgContainer,
              borderRadius: token.borderRadius,
              marginBottom: 10,
            }}
          >
            <Text strong>{t.profile.darkMode}</Text>
            <Switch
              checked={darkmode}
              onChange={toggledarkmode}
              checkedChildren={<MoonOutlined  />}
              unCheckedChildren={<SunOutlined  />}
            />
          </Space>

          <Divider style={{ margin: '8px 0' }} />

          {/* Logout */}
          <Button
            danger
            type="text"
            icon={<LogoutOutlined />}
            block
            style={{ textAlign: 'left' }}
            onClick={handleLogout}
          >
            {t.profile.logout}
          </Button>
        </div>
      }
    >
      <Space style={{ cursor: 'pointer' }}>
        <Avatar
        onClick={()=>handleSetIsOpenChooseProduct()}
          style={{
            fontSize: 20,
            backgroundColor: token.colorPrimaryBg,
            color: token.colorPrimary,
          }}
          icon={<UserOutlined />}
        />
      </Space>
    </Popover>
  )
}