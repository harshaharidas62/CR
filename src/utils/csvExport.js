import { formatLeadCode } from './leadMapper';

const escapeCsvCell = (value) => {
  const stringVal = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(stringVal)) {
    return `"${stringVal.replace(/"/g, '""')}"`;
  }
  return stringVal;
};

/**
 * Exports an array of CRM leads to a downloadable CSV file.
 */
export const exportLeadsToCSV = (leads, filename = 'crm-leads-export.csv') => {
  if (!Array.isArray(leads) || leads.length === 0) {
    return false;
  }

  const headers = [
    'Lead ID',
    'First Name',
    'Last Name',
    'Email',
    'Phone',
    'Company',
    'Lead Source',
    'Status',
    'Follow-Up Date',
    'Created At',
    'Notes',
  ];

  const rows = leads.map((lead) => [
    lead.leadCode || formatLeadCode(lead.id),
    lead.firstName,
    lead.lastName,
    lead.email,
    lead.phone,
    lead.company,
    lead.source,
    lead.status,
    lead.followUpDate || '',
    lead.createdAt || '',
    lead.notes || '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
