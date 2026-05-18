// @ts-nocheck
// Local demo service for user management
// Uses localStorage to persist a simple users array.
// Exposes: getUsers, createUser, updateUser, deleteUser

const KEY = "erp_users";

const read = () => {
  try {
    const raw = localStorage.getItem(KEY) || "[]";
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
};

const write = (arr) => {
  localStorage.setItem(KEY, JSON.stringify(arr));
};

export async function getUsers() {
  // In a real app this would call an API endpoint
  return read();
}

export async function createUser(payload) {
  if (!payload.username) throw new Error("username required");
  const users = read();
  if (users.some((u) => u.username === payload.username)) throw new Error("username taken");
  const id = Date.now();
  const user = {
    id,
    fullName: payload.fullName || payload.username,
    username: payload.username,
    password: payload.password || "",
    role: payload.role || "user",
    email: payload.email || "",
    phone: payload.phone || "",
    permissions: payload.permissions || [],
    active: !!payload.active,
    createdAt: Date.now(),
  };
  users.push(user);
  write(users);
  return user;
}

export async function updateUser(id, updates) {
  const users = read();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error("user not found");
  users[idx] = { ...users[idx], ...updates, updatedAt: Date.now() };
  write(users);
  return users[idx];
}

export async function deleteUser(id) {
  const users = read();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return false;
  // For safety keep record but mark inactive instead of hard delete
  users[idx].active = false;
  users[idx].deletedAt = Date.now();
  write(users);
  return true;
}
