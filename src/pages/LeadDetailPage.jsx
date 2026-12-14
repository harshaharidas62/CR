import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Edit3,
  FileText,
  Globe,
  Mail,
  Phone,
  Trash2,
} from 'lucide-react';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ActivityTimeline from '../components/leads/ActivityTimeline';
import LeadStatusSelect from '../components/leads/LeadStatusSelect';
import {
  deleteLead,
  fetchLeadById,
  updateLeadStatus,
} from '../store/leadSlice';
import {
  formatDate,
  formatDateTime,
  getFollowUpMeta,
  getFullName,
  getInitials,
} from '../utils/formatters';

export default function LeadDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: leads,
    selectedLead,
    activities,
    detailLoading,
    submitting,
    error,
  } = useSelector((state) => state.leads);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchLeadById(id));
    }
  }, [dispatch, id]);

  const lead = useMemo(() => {
    if (selectedLead && String(selectedLead.id) === String(id)) {
      return selectedLead;
    }
    return leads.find((item) => String(item.id) === String(id)) || null;
  }, [selectedLead, leads, id]);

  const leadActivities = useMemo(() => {
    return activities.filter((item) => String(item.leadId) === String(id));
  }, [activities, id]);

  const handleStatusChange = async (nextStatus) => {
    if (!lead) return;
    setUpdatingStatus(true);
    await dispatch(updateLeadStatus({ id: lead.id, status: nextStatus }));
    setUpdatingStatus(false);
  };

  const handleDelete = async () => {
    if (!lead) return;
    const result = await dispatch(deleteLead(lead.id));
    if (deleteLead.fulfilled.match(result)) {
      setConfirmOpen(false);
      navigate('/leads', { replace: true });
    }
  };

  if (detailLoading && !lead) {
    return <LoadingSpinner label="Loading lead profile..." />;
  }

  if (!lead) {
    return (
      <EmptyState
        title="Lead not found"
        description={error || 'The requested lead could not be found or was deleted.'}
        action={
          <Link to="/leads" className="crm-btn-primary">
            Back to Leads
          </Link>
        }
      />
    );
  }

  const fullName = getFullName(lead.firstName, lead.lastName);
  const followMeta = getFollowUpMeta(lead.followUpDate);

  return (
    <div className="space-y-6">
      {/* Back & Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/leads"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Leads Directory
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to={`/leads/${lead.id}/edit`} className="crm-btn-secondary">
            <Edit3 className="h-4 w-4" />
            Edit Lead
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Profile Header Card */}
      <div className="crm-card p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {lead.avatar ? (
              <img
                src={lead.avatar}
                alt={fullName}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-blue-100 dark:ring-slate-700"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy-800 text-lg font-bold text-white">
                {getInitials(lead.firstName, lead.lastName)}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  {fullName}
                </h2>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-navy-800 dark:bg-blue-950/60 dark:text-blue-300">
                  {lead.leadCode}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {lead.company || 'Independent Prospect'} &bull; Source:{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {lead.source}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Pipeline Status
            </span>
            <LeadStatusSelect
              value={lead.status}
              size="md"
              disabled={updatingStatus}
              onChange={handleStatusChange}
            />
          </div>
        </div>
      </div>

      {/* Details Grid + Lead Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="crm-card p-6 lg:col-span-2 space-y-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Contact &amp; Lead Information
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">Email</p>
                <a
                  href={`mailto:${lead.email}`}
                  className="mt-0.5 block text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 break-all"
                >
                  {lead.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">Phone</p>
                <a
                  href={`tel:${lead.phone}`}
                  className="mt-0.5 block text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                >
                  {lead.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">Company</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {lead.company || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">Lead Source</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {lead.source}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Follow-up Date
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {lead.followUpDate ? formatDate(lead.followUpDate) : 'Not scheduled'}
                  </span>
                  {followMeta && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${followMeta.classes}`}
                    >
                      {followMeta.label}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-slate-400">Created / Updated</p>
                <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                  Created: {formatDateTime(lead.createdAt)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Updated: {formatDateTime(lead.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <FileText className="h-3.5 w-3.5" />
              Notes &amp; Context
            </div>
            <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {lead.notes || 'No notes have been added for this lead yet.'}
            </p>
          </div>
        </div>

        {/* Lead Activity Timeline */}
        <div className="crm-card p-6">
          <h3 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Lead Activity Timeline
          </h3>
          <ActivityTimeline
            activities={leadActivities}
            existingLeadIds={[lead.id]}
            limit={10}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Lead"
        message={`Are you sure you want to delete "${fullName}" (${lead.leadCode})?`}
        confirmLabel="Delete Lead"
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
