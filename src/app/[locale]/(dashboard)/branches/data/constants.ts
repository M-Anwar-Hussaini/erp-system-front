// @ts-nocheck
// Branch management constants and options

export const REGIONS = [
  { label: 'North', value: 'north' },
  { label: 'South', value: 'south' },
  { label: 'East', value: 'east' },
  { label: 'West', value: 'west' },
];

export const FACTORY_TYPES = [
  { label: 'Assembly', value: 'assembly' },
  { label: 'Manufacturing', value: 'manufacturing' },
  { label: 'Warehouse', value: 'warehouse' },
  { label: 'Distribution', value: 'distribution' },
  { label: 'Mixed', value: 'mixed' },
];

export const BRANCH_STATUS = {
  open: { label: 'Open', color: 'green' },
  closed: { label: 'Closed', color: 'default' },
  maintenance: { label: 'Maintenance', color: 'orange' },
};

export const COMPLIANCE_STATUS = [
  { label: 'Compliant', value: 'compliant' },
  { label: 'Pending Review', value: 'pending' },
  { label: 'Non-Compliant', value: 'non_compliant' },
];

export const ALERT_TYPES = {
  quality: { label: 'Quality', color: 'red' },
  safety: { label: 'Safety', color: 'orange' },
  machine_down: { label: 'Machine Down', color: 'volcano' },
  low_stock: { label: 'Low Stock', color: 'gold' },
  late_shipment: { label: 'Late Shipment', color: 'blue' },
};

export const ALERT_SLA_STATUS = [
  { label: 'New', value: 'new' },
  { label: 'Investigating', value: 'investigating' },
  { label: 'Resolved', value: 'resolved' },
];

export const ROLES = [
  { value: 'admin', label: 'Admin', description: 'Full access to everything' },
  { value: 'hq_ops', label: 'HQ Ops', description: 'Manage branches + approve changes' },
  { value: 'branch_manager', label: 'Branch Manager', description: 'Edit their branch only' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access' },
];

export const MODULE_PERMISSIONS = [
  'inventory', 'production', 'hr', 'finance', 'quality', 'safety',
];

export const SORT_OPTIONS = [
  { label: 'Performance', value: 'performance' },
  { label: 'Last Updated', value: 'last_updated' },
  { label: 'Alerts Count', value: 'alerts_count' },
];

export const CURRENCIES = [
  { label: 'AFN', value: 'AFN' },
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
];

export const TIMEZONES = [
  { label: 'Asia/Kabul (UTC+4:30)', value: 'Asia/Kabul' },
  { label: 'UTC', value: 'UTC' },
  { label: 'Europe/London', value: 'Europe/London' },
];
