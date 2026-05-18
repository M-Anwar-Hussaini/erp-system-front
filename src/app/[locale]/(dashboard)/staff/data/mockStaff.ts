// @ts-nocheck
// Mock staff list with attendance, salary, and related data

export const DEPARTMENTS = [
  { value: 'operations', label: 'Operations' },
  { value: 'sales', label: 'Sales' },
  { value: 'hr', label: 'Human Resources' },
  { value: 'finance', label: 'Finance' },
  { value: 'it', label: 'IT' },
  { value: 'warehouse', label: 'Warehouse' },
];

export const ROLES = [
  { value: 'manager', label: 'Manager' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'associate', label: 'Associate' },
  { value: 'specialist', label: 'Specialist' },
  { value: 'analyst', label: 'Analyst' },
];

export const MOCK_STAFF = [
  {
    id: 'STF001',
    fullName: 'Sarah Mitchell',
    email: 'sarah.mitchell@company.com',
    phone: '+1 555-0101',
    department: 'operations',
    role: 'manager',
    salary: 72000,
    currency: 'USD',
    leaveBalanceDays: 14,
    joinDate: '2022-03-15',
    status: 'active',
    branchId: 'br1',
    branchName: 'HQ Main',
    address: '123 Business Ave, City',
    emergencyContact: 'John Mitchell',
    emergencyPhone: '+1 555-0102',
    bankAccount: '****4521',
    taxId: 'TID-001',
    documents: ['Contract 2022', 'ID Copy', 'Certification'],
  },
  {
    id: 'STF002',
    fullName: 'James Chen',
    email: 'james.chen@company.com',
    phone: '+1 555-0103',
    department: 'sales',
    role: 'supervisor',
    salary: 58000,
    currency: 'USD',
    leaveBalanceDays: 12,
    joinDate: '2023-01-10',
    status: 'active',
    branchId: 'br1',
    branchName: 'HQ Main',
    address: '456 Sales St, City',
    emergencyContact: 'Lisa Chen',
    emergencyPhone: '+1 555-0104',
    bankAccount: '****7832',
    taxId: 'TID-002',
    documents: ['Contract 2023', 'ID Copy'],
  },
  {
    id: 'STF003',
    fullName: 'Maria Garcia',
    email: 'maria.garcia@company.com',
    phone: '+1 555-0105',
    department: 'hr',
    role: 'specialist',
    salary: 52000,
    currency: 'USD',
    leaveBalanceDays: 16,
    joinDate: '2022-08-22',
    status: 'active',
    branchId: 'br2',
    branchName: 'West Branch',
    address: '789 HR Blvd, City',
    emergencyContact: 'Carlos Garcia',
    emergencyPhone: '+1 555-0106',
    bankAccount: '****9012',
    taxId: 'TID-003',
    documents: ['Contract 2022', 'ID Copy', 'HR Cert'],
  },
  {
    id: 'STF004',
    fullName: 'David Park',
    email: 'david.park@company.com',
    phone: '+1 555-0107',
    department: 'finance',
    role: 'analyst',
    salary: 62000,
    currency: 'USD',
    leaveBalanceDays: 10,
    joinDate: '2021-11-05',
    status: 'active',
    branchId: 'br1',
    branchName: 'HQ Main',
    address: '321 Finance Rd, City',
    emergencyContact: 'Emily Park',
    emergencyPhone: '+1 555-0108',
    bankAccount: '****3456',
    taxId: 'TID-004',
    documents: ['Contract 2021', 'ID Copy', 'CPA'],
  },
  {
    id: 'STF005',
    fullName: 'Emma Wilson',
    email: 'emma.wilson@company.com',
    phone: '+1 555-0109',
    department: 'it',
    role: 'specialist',
    salary: 68000,
    currency: 'USD',
    leaveBalanceDays: 18,
    joinDate: '2023-05-12',
    status: 'active',
    branchId: 'br1',
    branchName: 'HQ Main',
    address: '555 Tech Lane, City',
    emergencyContact: 'Tom Wilson',
    emergencyPhone: '+1 555-0110',
    bankAccount: '****6789',
    taxId: 'TID-005',
    documents: ['Contract 2023', 'ID Copy'],
  },
  {
    id: 'STF006',
    fullName: 'Alex Turner',
    email: 'alex.turner@company.com',
    phone: '+1 555-0111',
    department: 'warehouse',
    role: 'associate',
    salary: 42000,
    currency: 'USD',
    leaveBalanceDays: 20,
    joinDate: '2024-02-01',
    status: 'active',
    branchId: 'br2',
    branchName: 'West Branch',
    address: '100 Warehouse Dr, City',
    emergencyContact: 'Sam Turner',
    emergencyPhone: '+1 555-0112',
    bankAccount: '****1122',
    taxId: 'TID-006',
    documents: ['Contract 2024', 'ID Copy'],
  },
  {
    id: 'STF007',
    fullName: 'Olivia Brown',
    email: 'olivia.brown@company.com',
    phone: '+1 555-0113',
    department: 'operations',
    role: 'associate',
    salary: 45000,
    currency: 'USD',
    leaveBalanceDays: 8,
    joinDate: '2023-09-18',
    status: 'on_leave',
    branchId: 'br1',
    branchName: 'HQ Main',
    address: '200 Ops Way, City',
    emergencyContact: 'Mike Brown',
    emergencyPhone: '+1 555-0114',
    bankAccount: '****3344',
    taxId: 'TID-007',
    documents: ['Contract 2023', 'ID Copy'],
  },
];

const BASE_HOURS = 8;

// Parse "HH:mm" to minutes since midnight
function timeToMinutes(t) {
  if (!t || typeof t !== 'string') return 0;
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

// Minutes to "Hh Mm" or "0h" if done
function formatRemaining(mins) {
  if (mins <= 0) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

// Attendance records per staff (last 30 days sample) — login (checkIn), logout (checkOut), remaining for 8hr base
export function getStaffAttendance(staffId) {
  const records = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const day = d.getDay();
    if (day === 0 || day === 6) continue;
    const checkIn = new Date(d);
    checkIn.setHours(8, 30 + (i % 3), 0, 0);
    const checkOut = new Date(d);
    checkOut.setHours(17, 0 + (i % 2), 0, 0);
    const checkInStr = checkIn.toTimeString().slice(0, 5);
    const checkOutStr = checkOut.toTimeString().slice(0, 5);
    const workedMins = timeToMinutes(checkOutStr) - timeToMinutes(checkInStr);
    const workedHours = Math.round((workedMins / 60) * 10) / 10;
    const remainingMins = Math.max(0, BASE_HOURS * 60 - workedMins);
    records.push({
      date: d.toISOString().split('T')[0],
      checkIn: checkInStr,
      checkOut: checkOutStr,
      hours: workedHours,
      remaining: formatRemaining(remainingMins),
      remainingMins,
      status: i === 0 && staffId === 'STF007' ? 'leave' : 'present',
      notes: i === 0 && staffId === 'STF007' ? 'Sick leave' : null,
    });
  }
  return records;
}

export function getBaseHours() {
  return BASE_HOURS;
}

// Salary history (last 6 months)
export function getStaffSalaryHistory(staffId) {
  const staff = MOCK_STAFF.find((s) => s.id === staffId);
  if (!staff) return [];
  const history = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    history.push({
      month: d.toLocaleString('default', { month: 'long', year: 'numeric' }),
      baseSalary: staff.salary,
      bonus: i === 5 ? 500 : 0,
      deductions: 1200,
      net: staff.salary + (i === 5 ? 500 : 0) - 1200,
      status: 'paid',
      paidDate: new Date(d.getFullYear(), d.getMonth(), 28).toISOString().split('T')[0],
    });
  }
  return history;
}

const staffOverrides = {};
export function getStaffById(id) {
  const base = MOCK_STAFF.find((s) => s.id === id) || null;
  if (!base) return null;
  return { ...base, ...staffOverrides[id] };
}
export function updateStaff(id, updates) {
  const staff = getStaffById(id);
  if (!staff) return null;
  staffOverrides[id] = { ...staffOverrides[id], ...updates };
  return { ...staff, ...updates };
}

// ——— Shifts (admin CRUD) ———
let MOCK_SHIFTS = [
  { id: 'SHF001', name: 'Morning', startTime: '06:00', endTime: '14:00', durationHours: 8, isActive: true },
  { id: 'SHF002', name: 'Evening', startTime: '14:00', endTime: '22:00', durationHours: 8, isActive: true },
  { id: 'SHF003', name: 'Night', startTime: '22:00', endTime: '06:00', durationHours: 8, isActive: true },
];

export function getShifts() {
  return [...MOCK_SHIFTS];
}

export function getShiftById(id) {
  return MOCK_SHIFTS.find((s) => s.id === id) || null;
}

export function addShift(shift) {
  const id = 'SHF' + String(MOCK_SHIFTS.length + 1).padStart(3, '0');
  const newShift = { ...shift, id, isActive: shift.isActive !== false };
  MOCK_SHIFTS = [...MOCK_SHIFTS, newShift];
  return newShift;
}

export function updateShift(id, updates) {
  const idx = MOCK_SHIFTS.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  MOCK_SHIFTS = MOCK_SHIFTS.map((s, i) => (i === idx ? { ...s, ...updates } : s));
  return MOCK_SHIFTS[idx];
}

export function deleteShift(id) {
  const prev = MOCK_SHIFTS.length;
  MOCK_SHIFTS = MOCK_SHIFTS.filter((s) => s.id !== id);
  return prev !== MOCK_SHIFTS.length;
}
