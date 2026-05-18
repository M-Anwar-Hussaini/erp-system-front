// @ts-nocheck
// Service: projectService
// Purpose: Provide GET/POST/PUT/DELETE operations for projects using fetch.
// Each function returns parsed JSON on success or throws an Error with a message.

const API_BASE = '/api/projects'

async function handleResponse(res) {
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch (e) {
    data = text
  }
  if (!res.ok) {
    const err = data && data.message ? data.message : res.statusText || 'Server error'
    throw new Error(err)
  }
  return data
}

// GET list or single project
// Return mock projects for local testing
const MOCK_PROJECTS = [
  {
    id: 'p1',
    name: 'پروژه الف',
    contractAmount: 10000000,
    paidAmount: 6000000,
    progress: 60,
    status: 'در حال کار',
    isSupervise: false,
  },
  {
    id: 'p2',
    name: 'پروژه ب',
    contractAmount: 20000000,
    paidAmount: 20000000,
    progress: 100,
    status: 'completed',
    isSupervise: false,
  },
  {
    id: 'p3',
    name: 'پروژه پ',
    contractAmount: 15000000,
    paidAmount: 5000000,
    progress: 33,
    status: 'کنسل شده',
    isSupervise: false,
  },
  {
    id: 's1',
    name: 'نظارت روی پروژه الف',
    contractAmount: 5000000,
    paidAmount: 1000000,
    progress: 20,
    status: 'در حال کار',
    isSupervise: true,
  },
  {
    id: 's2',
    name: 'نظارت تمام‌شده',
    contractAmount: 3000000,
    paidAmount: 3000000,
    progress: 100,
    status: 'تمام شده',
    isSupervise: true,
  },
]

function getMockProjects() {
  return new Promise((resolve) => setTimeout(() => resolve(MOCK_PROJECTS), 250))
}

// GET list or single project
export async function getProjects(query = '', options = {}) {
  const { mock = false } = options || {}
  if (mock) {
    return getMockProjects()
  }

  const url = query ? `${API_BASE}?${query}` : API_BASE
  const res = await fetch(url)
  return handleResponse(res)
}

// POST create
export async function createProject(payload, options = {}) {
  const { mock = false } = options || {}
  if (mock) {
    const id = `m${Date.now()}`
    const created = { id, ...payload }
    MOCK_PROJECTS.unshift(created)
    return Promise.resolve(created)
  }

  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}

// PUT update by id
export async function updateProject(id, payload, options = {}) {
  const { mock = false } = options || {}
  if (mock) {
    const idx = MOCK_PROJECTS.findIndex((p) => p.id === id)
    if (idx === -1) throw new Error('Not found')
    MOCK_PROJECTS[idx] = { ...MOCK_PROJECTS[idx], ...payload }
    return Promise.resolve(MOCK_PROJECTS[idx])
  }

  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}

// DELETE by id
export async function deleteProject(id, options = {}) {
  const { mock = false } = options || {}
  if (mock) {
    const idx = MOCK_PROJECTS.findIndex((p) => p.id === id)
    if (idx === -1) throw new Error('Not found')
    MOCK_PROJECTS.splice(idx, 1)
    return Promise.resolve({ success: true })
  }

  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
  return handleResponse(res)
}

export default { getProjects, createProject, updateProject, deleteProject }
