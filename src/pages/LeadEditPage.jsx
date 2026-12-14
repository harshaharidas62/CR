import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import LeadForm from '../components/leads/LeadForm';
import { fetchLeadById, updateLead } from '../store/leadSlice';
import { getFullName } from '../utils/formatters';

export default function LeadEditPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: leads,
    selectedLead,
    detailLoading,
    submitting,
    error,
  } = useSelector((state) => state.leads);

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

  const handleSubmit = async (formData) => {
    const result = await dispatch(updateLead({ id, data: formData }));
    if (updateLead.fulfilled.match(result)) {
      navigate(`/leads/${id}`);
    }
  };

  if (detailLoading && !lead) {
    return <LoadingSpinner label="Loading lead details..." />;
  }

  if (!lead) {
    return (
      <EmptyState
        title="Lead not found"
        description={error || 'Unable to locate the lead you want to edit.'}
        action={
          <Link to="/leads" className="crm-btn-primary">
            Back to Leads
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={`/leads/${id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {getFullName(lead.firstName, lead.lastName)}
      </Link>

      <div className="crm-card p-6 sm:p-8">
        <div className="mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Edit Lead
            </h2>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-navy-800 dark:bg-blue-950/60 dark:text-blue-300">
              {lead.leadCode}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Update contact information, pipeline stage, follow-up schedule, or notes.
          </p>
        </div>

        <LeadForm
          key={`${lead.id}-${lead.updatedAt || ''}`}
          initialValues={lead}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/leads/${id}`)}
          submitting={submitting}
          submitLabel="Update Lead"
        />
      </div>
    </div>
  );
}
