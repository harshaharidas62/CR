import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { LEAD_SOURCES, LEAD_STATUSES } from '../../utils/constants';
import { validateLeadForm } from '../../utils/validators';

const DEFAULT_FORM_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  source: 'Website',
  status: 'New',
  followUpDate: '',
  notes: '',
};

export default function LeadForm({
  initialValues,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save Lead',
}) {
  const [formData, setFormData] = useState(() => ({
    ...DEFAULT_FORM_VALUES,
    ...initialValues,
  }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValues = { ...formData, [name]: value };
    setFormData(nextValues);

    if (touched[name]) {
      const validationErrors = validateLeadForm(nextValues);
      setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const validationErrors = validateLeadForm(formData);
    setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateLeadForm(formData);
    setErrors(validationErrors);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix the highlighted validation errors.');
      return;
    }

    onSubmit(formData);
  };

  const renderError = (field) =>
    errors[field] ? (
      <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
        {errors[field]}
      </p>
    ) : null;

  const inputBorderClass = (field) =>
    errors[field]
      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
      : '';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* First Name */}
        <div>
          <label
            htmlFor="firstName"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            First Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            value={formData.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Sophia"
            className={`crm-input ${inputBorderClass('firstName')}`}
          />
          {renderError('firstName')}
        </div>

        {/* Last Name */}
        <div>
          <label
            htmlFor="lastName"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Last Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            value={formData.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Anderson"
            className={`crm-input ${inputBorderClass('lastName')}`}
          />
          {renderError('lastName')}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="sophia.anderson@company.com"
            className={`crm-input ${inputBorderClass('email')}`}
          />
          {renderError('email')}
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="+1 (555) 234-5678"
            className={`crm-input ${inputBorderClass('phone')}`}
          />
          {renderError('phone')}
        </div>

        {/* Company */}
        <div>
          <label
            htmlFor="company"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Company Name
          </label>
          <input
            id="company"
            name="company"
            type="text"
            value={formData.company}
            onChange={handleChange}
            placeholder="e.g. Acme Corp"
            className="crm-input"
          />
        </div>

        {/* Follow-up Date */}
        <div>
          <label
            htmlFor="followUpDate"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Follow-up Date
          </label>
          <input
            id="followUpDate"
            name="followUpDate"
            type="date"
            value={formData.followUpDate}
            onChange={handleChange}
            className="crm-input"
          />
        </div>

        {/* Lead Source */}
        <div>
          <label
            htmlFor="source"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Lead Source
          </label>
          <select
            id="source"
            name="source"
            value={formData.source}
            onChange={handleChange}
            className="crm-input"
          >
            {LEAD_SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        {/* Lead Status */}
        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Lead Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="crm-input"
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label
          htmlFor="notes"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          value={formData.notes}
          onChange={handleChange}
          placeholder="Add context about lead requirements, budget, or next conversation steps..."
          className="crm-input resize-y"
        />
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="crm-btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="crm-btn-primary"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
