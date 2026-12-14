import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  FilterX,
  Loader2,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { toast } from 'react-toastify';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import LeadStatusSelect from '../components/leads/LeadStatusSelect';
import { useDebounce } from '../hooks/useDebounce';
import {
  deleteLead,
  fetchLeads,
  resetFilters,
  setPage,
  setPageSize,
  setSearchQuery,
  setSortBy,
  setSortOrder,
  setSourceFilter,
  setStatusFilter,
  updateLeadStatus,
} from '../store/leadSlice';
import { LEAD_SOURCES, LEAD_STATUSES } from '../utils/constants';
import { exportLeadsToCSV } from '../utils/csvExport';
import {
  formatDate,
  getFollowUpMeta,
  getFullName,
  getInitials,
} from '../utils/formatters';

export default function LeadsPage() {
  const dispatch = useDispatch();
  const {
    items: leads,
    pagination,
    loading,
    submitting,
    error,
    searchQuery,
    statusFilter,
    sourceFilter,
    sortBy,
    sortOrder,
  } = useSelector((state) => state.leads);

  const [leadToDelete, setLeadToDelete] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const debouncedQuery = useDebounce(searchQuery, 350);

  // Fetch leads from Express/MongoDB backend whenever filters, sort, or page change
  useEffect(() => {
    dispatch(
      fetchLeads({
        search: debouncedQuery,
        status: statusFilter,
        source: sourceFilter,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      })
    );
  }, [
    dispatch,
    debouncedQuery,
    statusFilter,
    sourceFilter,
    sortBy,
    sortOrder,
    pagination.page,
    pagination.limit,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    sourceFilter !== 'All';

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingStatusId(id);
    await dispatch(updateLeadStatus({ id, status: nextStatus }));
    setUpdatingStatusId(null);
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
    const result = await dispatch(deleteLead(leadToDelete.id));
    setLeadToDelete(null);
    if (deleteLead.fulfilled.match(result)) {
      dispatch(
        fetchLeads({
          search: debouncedQuery,
          status: statusFilter,
          source: sourceFilter,
          sortBy,
          sortOrder,
          page:
            leads.length === 1 && pagination.page > 1
              ? pagination.page - 1
              : pagination.page,
          limit: pagination.limit,
        })
      );
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) {
      toast.warning('No leads available to export.');
      return;
    }
    const dateStamp = new Date().toISOString().split('T')[0];
    exportLeadsToCSV(leads, `scalino-crm-leads-${dateStamp}.csv`);
    toast.success(`Exported ${leads.length} leads to CSV.`);
  };

  const toggleSortOrder = () => {
    dispatch(setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'));
  };

  if (loading && leads.length === 0) {
    return <LoadingSpinner label="Loading leads directory..." />;
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Leads Directory
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, update pipeline status, and manage every prospect.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="crm-btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <Link to="/leads/new" className="crm-btn-primary">
            <UserPlus className="h-4 w-4" />
            Add Lead
          </Link>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="crm-card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search by name, email, or company..."
              aria-label="Search leads"
              className="crm-input pl-10 pr-9"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-blue-500" />
            )}
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => dispatch(setStatusFilter(e.target.value))}
              aria-label="Filter by lead status"
              className="crm-input"
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Source Filter */}
          <div className="md:col-span-2">
            <select
              value={sourceFilter}
              onChange={(e) => dispatch(setSourceFilter(e.target.value))}
              aria-label="Filter by lead source"
              className="crm-input"
            >
              <option value="All">All Sources</option>
              {LEAD_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By + Order */}
          <div className="flex gap-2 md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
              aria-label="Sort leads by"
              className="crm-input flex-1"
            >
              <option value="createdAt">Sort: Date</option>
              <option value="name">Sort: Name</option>
            </select>
            <button
              type="button"
              onClick={toggleSortOrder}
              className="crm-btn-secondary shrink-0 px-3"
              title={`Order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
              aria-label="Toggle sort order"
            >
              <ArrowUpDown className="h-4 w-4" />
              <span className="text-xs uppercase">{sortOrder}</span>
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Found{' '}
              <strong className="text-slate-900 dark:text-white">
                {pagination.total}
              </strong>{' '}
              matching lead{pagination.total === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={() => dispatch(resetFilters())}
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {error && leads.length === 0 && (
        <div className="crm-card border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          <p className="font-medium">Unable to load leads: {error}</p>
        </div>
      )}

      {/* Leads Content */}
      {leads.length === 0 ? (
        <EmptyState
          title="No matching leads"
          description={
            hasActiveFilters
              ? 'No leads match your current search or filter selection.'
              : 'Get started by adding your first customer lead.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={() => dispatch(resetFilters())}
                className="crm-btn-secondary"
              >
                Reset Filters
              </button>
            ) : (
              <Link to="/leads/new" className="crm-btn-primary">
                <UserPlus className="h-4 w-4" />
                Add Your First Lead
              </Link>
            )
          }
        />
      ) : (
        <div className="crm-card overflow-hidden">
          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Lead ID</th>
                  <th className="px-4 py-3.5">Customer Name</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Company</th>
                  <th className="px-4 py-3.5">Source</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {leads.map((lead) => {
                  const fullName = getFullName(lead.firstName, lead.lastName);
                  const followMeta = getFollowUpMeta(lead.followUpDate);

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-navy-800 dark:text-blue-300">
                        {lead.leadCode}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-navy-800 dark:bg-blue-950 dark:text-blue-300">
                            {getInitials(lead.firstName, lead.lastName)}
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/leads/${lead.id}`}
                              className="block truncate font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                            >
                              {fullName}
                            </Link>
                            {lead.followUpDate && (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                Follow-up: {formatDate(lead.followUpDate)}
                                {followMeta && (
                                  <span
                                    className={`rounded px-1.5 py-0 text-[10px] font-medium border ${followMeta.classes}`}
                                  >
                                    {followMeta.label}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        <span className="block max-w-[190px] truncate">
                          {lead.email}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {lead.phone}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-200">
                        <span className="block max-w-[150px] truncate">
                          {lead.company || '—'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {lead.source}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <LeadStatusSelect
                          value={lead.status}
                          disabled={updatingStatusId === lead.id}
                          onChange={(nextStatus) =>
                            handleStatusChange(lead.id, nextStatus)
                          }
                        />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            to={`/leads/${lead.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-blue-950/60 dark:hover:text-blue-400"
                            title="View Lead"
                            aria-label={`View ${fullName}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/leads/${lead.id}/edit`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                            title="Edit Lead"
                            aria-label={`Edit ${fullName}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setLeadToDelete(lead)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                            title="Delete Lead"
                            aria-label={`Delete ${fullName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="divide-y divide-slate-200 dark:divide-slate-800 md:hidden">
            {leads.map((lead) => {
              const fullName = getFullName(lead.firstName, lead.lastName);
              return (
                <div key={lead.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-navy-800 dark:bg-blue-950 dark:text-blue-300">
                        {getInitials(lead.firstName, lead.lastName)}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/leads/${lead.id}`}
                          className="block truncate text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          {fullName}
                        </Link>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {lead.leadCode} &bull; {lead.company || 'Independent'}
                        </p>
                      </div>
                    </div>

                    <LeadStatusSelect
                      value={lead.status}
                      disabled={updatingStatusId === lead.id}
                      onChange={(nextStatus) =>
                        handleStatusChange(lead.id, nextStatus)
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-1 text-xs text-slate-600 dark:text-slate-300">
                    <p className="truncate">Email: {lead.email}</p>
                    <p>Phone: {lead.phone}</p>
                    <p>Source: {lead.source}</p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="crm-btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <Link
                      to={`/leads/${lead.id}/edit`}
                      className="crm-btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setLeadToDelete(lead)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            onPageChange={(nextPage) => dispatch(setPage(nextPage))}
            onPageSizeChange={(nextLimit) => dispatch(setPageSize(nextLimit))}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(leadToDelete)}
        title="Delete Lead"
        message={
          leadToDelete
            ? `Are you sure you want to delete "${getFullName(
                leadToDelete.firstName,
                leadToDelete.lastName
              )}" (${leadToDelete.leadCode})? This will permanently remove the lead from MongoDB.`
            : ''
        }
        confirmLabel="Delete Lead"
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setLeadToDelete(null)}
      />
    </div>
  );
}
