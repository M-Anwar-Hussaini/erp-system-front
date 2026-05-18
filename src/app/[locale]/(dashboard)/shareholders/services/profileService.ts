// @ts-nocheck
// modules/shareholders/services/profileService.js
// Purpose: Handles API calls for shareholder profile (GET, PUT, etc.)
// ACCA: Profile management is key for shareholder records in ERP

const API_BASE = '/api/shareholders'

// Get shareholder profile by ID
// API: GET /api/shareholders/:id
export const getProfile = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/${id}`)
    if (!res.ok) throw new Error('Failed to fetch shareholder profile')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Update shareholder profile
// API: PUT /api/shareholders/:id
export const updateProfile = async (id, data) => {
  try {
    const res = await fetch(`${API_BASE}/${id}` , {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to update shareholder profile')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Delete shareholder profile
// API: DELETE /api/shareholders/:id
export const deleteProfile = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    })
    if (!res.ok) throw new Error('Failed to delete shareholder profile')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Create shareholder profile (not used in header, but for completeness)
// API: POST /api/shareholders
export const createProfile = async (data) => {
  try {
    const res = await fetch(`${API_BASE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to create shareholder profile')
    return await res.json()
  } catch (err) {
    throw err
  }
}
