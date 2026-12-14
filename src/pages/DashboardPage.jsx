import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  PhoneCall,
  RefreshCw,
  Sparkles,
  Target,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import ActivityTimeline from '../components/leads/ActivityTimeline';
import { fetchDashboardStats, setStatusFilter } from '../store/leadSlice';
import { LEAD_STATUSES, STATUS_CONFIG } from '../utils/constants';
import {
  formatDate,
  getFollowUpMeta,
  getFullName,
  getInitials,
} from '../utils/formatters';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dashboardStats, activities, statsLoading, error } = useSelector(
    (state) => state.leads
  );

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const {
    totalLeads,
    newLeads,
    contactedLeads,
    qualifiedLeads,
    convertedLeads,
    lostLeads,
    conversionRate,
    statusBreakdown,
    recentLeads,
    upcomingFollowUps,
  } = dashboardStats;

  const statusCountMap = {
    New: newLeads,
    Contacted: contactedLeads,
    Qualified: qualifiedLeads,
    Converted: convertedLeads,
    Lost: lostLeads,
    ...statusBreakdown,
  };

  const handleFilterNavigate = (status) => {
    dispatch(setStatusFilter(status));
    navigate('/leads');
  };

  if (statsLoading && totalLeads === 0 && recentLeads.length === 0) {
    return <LoadingSpinner label="Loading CRM dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Pipeline Summary
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of lead acquisition, stages, and upcoming follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => dispatch(fetchDashboardStats())}
            disabled={statsLoading}
            className="crm-btn-secondary"
          >
            <RefreshCw
              className={`h-4 w-4 ${statsLoading ? 'animate-spin' : ''}`}
            />
            Refresh Stats
          </button>
          <Link to="/leads/new" className="crm-btn-primary">
            <UserPlus className="h-4 w-4" />
            Add Lead
          </Link>
        </div>
      </div>

      {error && totalLeads === 0 && (
        <div className="crm-card border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          <p className="font-medium">Unable to load dashboard stats: {error}</p>
          <button
            type="button"
            onClick={() => dispatch(fetchDashboardStats())}
            className="mt-3 crm-btn-secondary"
          >
            Retry
          </button>
        </div>
      )}

      {/* 6 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Leads"
          value={totalLeads}
          subtitle={`${conversionRate}% conversion rate`}
          icon={Users}
          accentClass="bg-navy-100 text-navy-800 dark:bg-blue-950 dark:text-blue-300"
          onClick={() => handleFilterNavigate('All')}
        />
        <StatCard
          title="New Leads"
          value={newLeads}
          subtitle="Awaiting first touch"
          icon={Sparkles}
          accentClass="bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
          onClick={() => handleFilterNavigate('New')}
        />
        <StatCard
          title="Contacted"
          value={contactedLeads}
          subtitle="Active outreach"
          icon={PhoneCall}
          accentClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
          onClick={() => handleFilterNavigate('Contacted')}
        />
        <StatCard
          title="Qualified"
          value={qualifiedLeads}
          subtitle="Ready for proposal"
          icon={Target}
          accentClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
          onClick={() => handleFilterNavigate('Qualified')}
        />
        <StatCard
          title="Converted"
          value={convertedLeads}
          subtitle="Closed-won deals"
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
          onClick={() => handleFilterNavigate('Converted')}
        />
        <StatCard
          title="Lost Leads"
          value={lostLeads}
          subtitle="Closed-lost"
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
          onClick={() => handleFilterNavigate('Lost')}
        />
      </div>

      {/* Middle Section: Lead Status Overview + Upcoming Follow-ups + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Lead Status Overview */}
        <div className="crm-card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Lead Status Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Distribution across pipeline stages
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-navy-800 dark:bg-blue-950/60 dark:text-blue-300">
              {totalLeads} total
            </span>
          </div>

          <div className="space-y-4">
            {LEAD_STATUSES.map((status) => {
              const count = statusCountMap[status] || 0;
              const pct =
                totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
              const barColor = STATUS_CONFIG[status]?.bar || 'bg-blue-500';

              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {status}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-900 dark:text-white">
                        {count}
                      </strong>{' '}
                      ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Follow-Ups */}
        <div className="crm-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Follow-ups
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scheduled outreach reminders
              </p>
            </div>
            <CalendarClock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>

          {upcomingFollowUps.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No pending follow-up dates scheduled.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingFollowUps.map((lead) => {
                const followMeta = getFollowUpMeta(lead.followUpDate);
                return (
                  <li
                    key={lead.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/leads/${lead.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                      >
                        {getFullName(lead.firstName, lead.lastName)}
                      </Link>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {lead.company || 'Independent'} &bull;{' '}
                        {formatDate(lead.followUpDate)}
                      </p>
                    </div>
                    {followMeta && (
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${followMeta.classes}`}
                      >
                        {followMeta.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recent Activity Timeline */}
        <div className="crm-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Activity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest pipeline actions
              </p>
            </div>
          </div>

          <ActivityTimeline
            activities={activities}
            existingLeadIds={recentLeads.map((l) => l.id)}
            limit={5}
          />
        </div>
      </div>

      {/* Recent Leads Table */}
      <div className="crm-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Leads
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Newest prospects saved in MongoDB
            </p>
          </div>
          <Link
            to="/leads"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View all leads
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentLeads.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No leads yet.{' '}
            <Link
              to="/leads/new"
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Create your first lead
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Lead</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {recentLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-navy-800 dark:bg-blue-950 dark:text-blue-300">
                          {getInitials(lead.firstName, lead.lastName)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {getFullName(lead.firstName, lead.lastName)}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lead.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                      {lead.company || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                      {lead.source}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/leads/${lead.id}`}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
