// @ts-nocheck
'use client'
// @ts-nocheck

import { useState } from 'react'
import {
  Button,
  Input,
  Space,
  Typography,
  Popconfirm,
  Tooltip,
  Dropdown
} from 'antd'
import {
  LikeOutlined,
  LikeFilled,
  HeartOutlined,
  HeartFilled,
  SmileOutlined,
  SmileFilled,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons'
import { useCommentSocket } from './useCommentSocket'

const { Text } = Typography
const { TextArea } = Input

/* ---------------- reactions config ---------------- */
const REACTIONS = [
  {
    key: 'like',
    label: 'Like',
    icon: LikeOutlined,
    activeIcon: LikeFilled
  },
  {
    key: 'love',
    label: 'Love',
    icon: HeartOutlined,
    activeIcon: HeartFilled
  },
  {
    key: 'smile',
    label: 'Smile',
    icon: SmileOutlined,
    activeIcon: SmileFilled
  }
]

/* ---------------- helpers ---------------- */
const renderMessage = (text) =>
  text.split(/(@\w+)/g).map((p, i) =>
    p.startsWith('@') ? (
      <span key={i} style={{ color: '#1677ff' }}>{p}</span>
    ) : (
      p
    )
  )

/* ---------------- main ---------------- */
export default function CommentsSection({
  approvalId,
  initialComments = [],
  currentUser,
  status = 'Pending'
}) {
  const [comments, setComments] = useState(initialComments)
  const [editingId, setEditingId] = useState(null)
  const [editingValue, setEditingValue] = useState('')
  const [replyTo, setReplyTo] = useState(null)

  const { emit } = useCommentSocket((event) => {
    if (event.type === 'COMMENT_ADDED') {
      setComments((p) => [...p, event.payload])
    }
    if (event.type === 'COMMENT_UPDATED') {
      setComments((p) =>
        p.map((c) => (c.id === event.payload.id ? event.payload : c))
      )
    }
    if (event.type === 'COMMENT_DELETED') {
      setComments((p) => p.filter((c) => c.id !== event.payload))
    }
  })

  /* ---------------- actions ---------------- */
  const addComment = (text, parentId = null) => {
    emit('COMMENT_ADDED', {
      id: crypto.randomUUID(),
      approvalId,
      parentId,
      message: text,
      author: currentUser,
      createdAt: new Date().toISOString(),
      reactions: {},
      audit: {
        action: 'created',
        actor: currentUser.name,
        at: new Date().toISOString()
      }
    })
  }

  const saveEdit = (id) => {
    const c = comments.find((x) => x.id === id)
    if (!c) return

    emit('COMMENT_UPDATED', {
      ...c,
      message: editingValue,
      audit: {
        action: 'edited',
        actor: currentUser.name,
        at: new Date().toISOString()
      }
    })
    setEditingId(null)
  }

  const deleteComment = (id) => {
    emit('COMMENT_DELETED', id)
  }

  const toggleReaction = (id, reactionKey) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        const users = c.reactions?.[reactionKey] || []
        const exists = users.includes(currentUser.id)

        return {
          ...c,
          reactions: {
            ...c.reactions,
            [reactionKey]: exists
              ? users.filter((u) => u !== currentUser.id)
              : [...users, currentUser.id]
          },
          audit: {
            action: 'reacted',
            actor: currentUser.name,
            at: new Date().toISOString()
          }
        }
      })
    )
  }

  /* ---------------- render reactions ---------------- */
  const ReactionBar = ({ comment }) => {
    const pickerItems = REACTIONS.map((r) => ({
      key: r.key,
      label: (
        <Button
          type="text"
          icon={<r.icon />}
          onClick={() => toggleReaction(comment.id, r.key)}
        >
          {r.label}
        </Button>
      )
    }))

    return (
      <Space size={4} style={{ marginTop: 6 }}>
        {REACTIONS.map(({ key, icon: Icon, activeIcon: ActiveIcon }) => {
          const users = comment.reactions?.[key] || []
          if (!users.length) return null

          const isActive = users.includes(currentUser.id)
          const UsedIcon = isActive ? ActiveIcon : Icon

          return (
            <Tooltip
              key={key}
              title={users.join(', ')}
            >
              <Button
                size="small"
                type={isActive ? 'primary' : 'default'}
                icon={<UsedIcon />}
                onClick={() => toggleReaction(comment.id, key)}
              >
                {users.length}
              </Button>
            </Tooltip>
          )
        })}

        {/* reaction picker */}
        <Dropdown
          menu={{ items: pickerItems }}
          trigger={['hover']}
        >
          <Button size="small" icon={<PlusOutlined />} />
        </Dropdown>
      </Space>
    )
  }

  /* ---------------- render tree ---------------- */
  const renderTree = (parentId = null, level = 0) =>
    comments
      .filter((c) => c.parentId === parentId)
      .map((c) => {
        const canEdit =
          status === 'Pending' && c.author.id === currentUser.id

        return (
          <div
            key={c.id}
            style={{
              marginLeft: level ? 24 : 0,
              marginTop: 8,
              padding: 12,
              border: '1px solid #e8e8e8',
              borderRadius: 8,
              background: '#fafafa'
            }}
          >
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Text strong>{c.author.name}</Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {new Date(c.createdAt).toLocaleString()}
              </Text>
            </Space>

            {editingId === c.id ? (
              <>
                <TextArea
                  value={editingValue}
                  onChange={(e) => setEditingValue(e.target.value)}
                  rows={1}
                />
                <Space>
                  <Button size="small" type="primary" onClick={() => saveEdit(c.id)}>
                    Save
                  </Button>
                  <Button size="small" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </Space>
              </>
            ) : (
              <div style={{ marginTop: 6 }}>
                {renderMessage(c.message)}
              </div>
            )}

            <ReactionBar comment={c} />

            <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
              {c.audit.action} by {c.audit.actor}
            </div>

            <Space size="small">
              {status === 'Pending' && (
                <Button type="link" size="small" onClick={() => setReplyTo(c.id)}>
                  Reply
                </Button>
              )}
              {canEdit && (
                <>
                  <Button
                    icon={<EditOutlined />}
                    type="text"
                    onClick={() => {
                      setEditingId(c.id)
                      setEditingValue(c.message)
                    }}
                  />
                  <Popconfirm
                    title="Delete comment?"
                    onConfirm={() => deleteComment(c.id)}
                  >
                    <Button icon={<DeleteOutlined />} type="text" danger />
                  </Popconfirm>
                </>
              )}
            </Space>

            {renderTree(c.id, level + 1)}
          </div>
        )
      })

  return (
    <div>
      {renderTree()}

      {status === 'Pending' && (
        <div style={{ marginTop: 12 }}>
          <ReplyInput
            placeholder={replyTo ? 'Reply…' : 'Add a comment…'}
            onSubmit={(v) => {
              addComment(v, replyTo)
              setReplyTo(null)
            }}
          />
        </div>
      )}
    </div>
  )
}

/* ---------------- ReplyInput ---------------- */
function ReplyInput({ onSubmit, placeholder }) {
  const [value, setValue] = useState('')

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <TextArea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={1}
        placeholder={placeholder}
      />
      <Button
        type="primary"
        onClick={() => {
          if (!value.trim()) return
          onSubmit(value.trim())
          setValue('')
        }}
      >
        Send
      </Button>
    </div>
  )
}
