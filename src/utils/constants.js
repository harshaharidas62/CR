export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Lost',
];

export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'LinkedIn',
  'Cold Call',
  'Email Campaign',
  'Partner',
  'Other',
];

export const STATUS_CONFIG = {
  New: {
    badge:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    dot: 'bg-sky-500',
    bar: 'bg-sky-500',
  },
  Contacted: {
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
  },
  Qualified: {
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    dot: 'bg-indigo-500',
    bar: 'bg-indigo-500',
  },
  Converted: {
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
  Lost: {
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
};

export const STORAGE_KEYS = {
  TOKEN: 'crm_access_token',
  USER: 'crm_auth_user',
  ACTIVITIES: 'crm_activities',
  THEME: 'crm_theme',
};

export const DEFAULT_PAGE_SIZE = 8;
