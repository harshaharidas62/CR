export const formatLeadCode = (id) => {
  if (!id) return 'LD-0000';
  const raw = String(id);
  return `LD-${raw.slice(-6).toUpperCase()}`;
};

const toDateInputValue = (value) => {
  if (!value) return '';
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().split('T')[0];
};

/**
 * Normalizes a MongoDB Lead document returned by the Express backend.
 */
export const normalizeLead = (lead = {}) => {
  const id = String(lead.id || lead._id || '');

  return {
    id,
    leadCode: formatLeadCode(id),
    firstName: lead.firstName || '',
    lastName: lead.lastName || '',
    email: lead.email || '',
    phone: lead.phone || '',
    company: lead.company || '',
    source: lead.source || 'Website',
    status: lead.status || 'New',
    followUpDate: toDateInputValue(lead.followUpDate),
    notes: lead.notes || '',
    avatar: lead.avatar || '',
    createdAt: lead.createdAt || '',
    updatedAt: lead.updatedAt || lead.createdAt || '',
  };
};
