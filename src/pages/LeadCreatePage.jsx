import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LeadForm from '../components/leads/LeadForm';
import { createLead } from '../store/leadSlice';

export default function LeadCreatePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { submitting } = useSelector((state) => state.leads);

  const handleSubmit = async (formData) => {
    const result = await dispatch(createLead(formData));
    if (createLead.fulfilled.match(result)) {
      navigate(`/leads/${result.payload.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/leads"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Leads Directory
      </Link>

      <div className="crm-card p-6 sm:p-8">
        <div className="mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Create New Lead
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Capture prospect contact details, acquisition source, and pipeline status.
          </p>
        </div>

        <LeadForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/leads')}
          submitting={submitting}
          submitLabel="Create Lead"
        />
      </div>
    </div>
  );
}
