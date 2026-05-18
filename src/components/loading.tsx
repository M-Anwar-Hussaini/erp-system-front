// @ts-nocheck
'use client'
// @ts-nocheck

import { Skeleton } from "antd"

export default function Loading() {
  return (
    <div
      suppressHydrationWarning={true}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        background: 'transparent', // می‌توانید #fff یا #141414 برای بک‌گراند اضافه کنید
      }}
    >
    <Skeleton />
    </div>
  )
}
