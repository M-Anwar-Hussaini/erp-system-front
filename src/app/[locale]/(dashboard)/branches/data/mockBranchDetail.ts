// @ts-nocheck
// Mock data for branch detail sub-pages (teams, facilities, products, BOM, tickets, approvals)

export const MOCK_WORKERS = [
  { id: 1, name: 'Ali Hassan', role: 'operator', supervisor: 'Sara M.', shift: 'Morning', joinDate: '2024-01-15', branchId: 'BR-001' },
  { id: 2, name: 'Fatima Noori', role: 'supervisor', supervisor: '—', shift: 'Morning', joinDate: '2023-06-01', branchId: 'BR-001' },
  { id: 3, name: 'Omar Khan', role: 'operator', supervisor: 'Sara M.', shift: 'Evening', joinDate: '2024-03-20', branchId: 'BR-001' },
  { id: 4, name: 'Zahra Ali', role: 'technician', supervisor: 'Ahmad K.', shift: 'Morning', joinDate: '2023-11-10', branchId: 'BR-001' },
  { id: 5, name: 'Rahimullah', role: 'operator', supervisor: 'Fatima N.', shift: 'Evening', joinDate: '2024-02-01', branchId: 'BR-001' },
  { id: 6, name: 'Sara Mohammadi', role: 'supervisor', supervisor: '—', shift: 'Morning', joinDate: '2022-08-15', branchId: 'BR-001' },
  { id: 7, name: 'Ahmad Khan', role: 'manager', supervisor: '—', shift: 'Morning', joinDate: '2021-01-01', branchId: 'BR-001' },
];

export const MOCK_FACILITIES_LIST = [
  { id: 1, name: 'CNC Machine A1', type: 'machine', status: 'operational', lastMaintenance: '2025-02-01', branchId: 'BR-001' },
  { id: 2, name: 'Conveyor Line 1', type: 'line', status: 'operational', lastMaintenance: '2025-02-10', branchId: 'BR-001' },
  { id: 3, name: 'Conveyor Line 2', type: 'line', status: 'maintenance', lastMaintenance: '2025-01-15', branchId: 'BR-001' },
  { id: 4, name: 'Warehouse North', type: 'warehouse', status: 'operational', lastMaintenance: '2025-02-05', branchId: 'BR-001' },
  { id: 5, name: 'Forklift-01', type: 'vehicle', status: 'operational', lastMaintenance: '2025-02-12', branchId: 'BR-001' },
  { id: 6, name: 'Forklift-02', type: 'vehicle', status: 'operational', lastMaintenance: '2025-02-08', branchId: 'BR-001' },
];

export const MOCK_PRODUCTS_LIST = [
  { id: 1, sku: 'PRD-A', name: 'Product A', category: 'Assembly', bomVersion: 'BOM v2.1', branchId: 'BR-001' },
  { id: 2, sku: 'PRD-B', name: 'Product B', category: 'Manufacturing', bomVersion: 'BOM v2.1', branchId: 'BR-001' },
  { id: 3, sku: 'PRD-C', name: 'Product C', category: 'Assembly', bomVersion: 'BOM v2.0', branchId: 'BR-001' },
];

export const MOCK_BOM_ROWS = [
  { id: 1, bomVersion: 'BOM v2.1', productName: 'Product A', component: 'Raw Material X', quantity: 2, unit: 'kg', branchId: 'BR-001' },
  { id: 2, bomVersion: 'BOM v2.1', productName: 'Product A', component: 'Part Y', quantity: 4, unit: 'pcs', branchId: 'BR-001' },
  { id: 3, bomVersion: 'BOM v2.1', productName: 'Product B', component: 'Raw Material Z', quantity: 1.5, unit: 'kg', branchId: 'BR-001' },
  { id: 4, bomVersion: 'BOM v2.0', productName: 'Product C', component: 'Part Y', quantity: 2, unit: 'pcs', branchId: 'BR-001' },
];

export const MOCK_TICKETS = [
  { id: 1, type: 'quality', title: 'Defect rate above threshold', status: 'investigating', priority: 'high', createdAt: '2025-02-18T08:00:00', branchId: 'BR-001', createdBy: 'Ahmad Khan' },
  { id: 2, type: 'machine_down', title: 'Line 2 conveyor stopped', status: 'new', priority: 'critical', createdAt: '2025-02-18T09:30:00', branchId: 'BR-001', createdBy: 'Sara M.' },
  { id: 3, type: 'safety', title: 'Floor wet near Line 1', status: 'resolved', priority: 'medium', createdAt: '2025-02-17T14:00:00', branchId: 'BR-001', createdBy: 'Omar K.' },
];

export const MOCK_TICKET_TIMELINE = {
  1: [
    { id: 't1-1', action: 'created', by: 'Ahmad Khan', at: '2025-02-18T08:00:00', comment: null },
    { id: 't1-2', action: 'status', by: 'HQ Ops', at: '2025-02-18T09:00:00', comment: null, meta: { from: 'new', to: 'investigating' } },
    { id: 't1-3', action: 'comment', by: 'Sara M.', at: '2025-02-18T10:00:00', comment: 'Checking quality logs for the last batch.' },
  ],
  2: [
    { id: 't2-1', action: 'created', by: 'Sara M.', at: '2025-02-18T09:30:00', comment: null },
  ],
  3: [
    { id: 't3-1', action: 'created', by: 'Omar K.', at: '2025-02-17T14:00:00', comment: null },
    { id: 't3-2', action: 'status', by: 'Fatima N.', at: '2025-02-17T15:00:00', comment: null, meta: { from: 'new', to: 'resolved' } },
    { id: 't3-3', action: 'comment', by: 'Fatima N.', at: '2025-02-17T15:00:00', comment: 'Cleaned and sign posted.' },
  ],
};

export const MOCK_APPROVAL_REQUESTS = [
  { id: 1, type: 'Edit branch hours', requestedBy: 'Ahmad Khan', approvedBy: null, status: 'pending', when: '2025-02-18T09:00:00', branchId: 'BR-001', details: { field: 'workingHours', oldVal: '08:00-18:00', newVal: '06:00-22:00' } },
  { id: 2, type: 'Update reorder levels', requestedBy: 'Sara M.', approvedBy: 'HQ Ops', status: 'approved', when: '2025-02-17T14:00:00', branchId: 'BR-001', details: { field: 'reorderLevel', oldVal: '80', newVal: '100' } },
  { id: 3, type: 'Change manager', requestedBy: 'Admin', approvedBy: null, status: 'pending', when: '2025-02-18T10:00:00', branchId: 'BR-001', details: { field: 'manager', oldVal: 'Ahmad Khan', newVal: 'Sara Mohammadi' } },
];

export const MOCK_APPROVAL_TIMELINE = {
  1: [
    { id: 'a1-1', action: 'requested', by: 'Ahmad Khan', at: '2025-02-18T09:00:00', comment: 'Need extended hours for peak season.' },
  ],
  2: [
    { id: 'a2-1', action: 'requested', by: 'Sara M.', at: '2025-02-17T14:00:00', comment: null },
    { id: 'a2-2', action: 'approved', by: 'HQ Ops', at: '2025-02-17T15:00:00', comment: 'Approved as per inventory policy.' },
  ],
  3: [
    { id: 'a3-1', action: 'requested', by: 'Admin', at: '2025-02-18T10:00:00', comment: 'Promotion effective next month.' },
  ],
};
