import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { leadService } from '../services/leadService';
import { DEFAULT_PAGE_SIZE, STORAGE_KEYS } from '../utils/constants';
import { getFullName } from '../utils/formatters';
import { storage } from '../utils/storage';

const createActivityEntry = ({ leadId, leadName, type, description }) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  leadId: String(leadId),
  leadName,
  type,
  description,
  timestamp: new Date().toISOString(),
});

export const fetchLeads = createAsyncThunk(
  'leads/fetchLeads',
  async (params = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState().leads;
      const query = {
        search: params.search !== undefined ? params.search : state.searchQuery,
        status: params.status !== undefined ? params.status : state.statusFilter,
        source: params.source !== undefined ? params.source : state.sourceFilter,
        sortBy: params.sortBy !== undefined ? params.sortBy : state.sortBy,
        sortOrder:
          params.sortOrder !== undefined ? params.sortOrder : state.sortOrder,
        page: params.page !== undefined ? params.page : state.pagination.page,
        limit:
          params.limit !== undefined ? params.limit : state.pagination.limit,
      };

      return await leadService.fetchLeads(query);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load leads.');
    }
  }
);

export const fetchDashboardStats = createAsyncThunk(
  'leads/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      return await leadService.fetchDashboardStats();
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to load dashboard statistics.'
      );
    }
  }
);

export const fetchLeadById = createAsyncThunk(
  'leads/fetchLeadById',
  async (id, { rejectWithValue }) => {
    try {
      return await leadService.fetchLeadById(id);
    } catch (error) {
      return rejectWithValue(error.message || 'Lead not found.');
    }
  }
);

export const createLead = createAsyncThunk(
  'leads/createLead',
  async (formData, { rejectWithValue }) => {
    try {
      return await leadService.createLead(formData);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create lead.');
    }
  }
);

export const updateLead = createAsyncThunk(
  'leads/updateLead',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await leadService.updateLead(id, data);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update lead.');
    }
  }
);

export const updateLeadStatus = createAsyncThunk(
  'leads/updateLeadStatus',
  async ({ id, status }, { getState, rejectWithValue }) => {
    try {
      const existing = getState().leads.items.find(
        (lead) => String(lead.id) === String(id)
      );
      const previousStatus = existing?.status || '';
      const updatedLead = await leadService.updateLeadStatus(id, status);
      return { updatedLead, previousStatus };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update lead status.');
    }
  }
);

export const deleteLead = createAsyncThunk(
  'leads/deleteLead',
  async (id, { getState, rejectWithValue }) => {
    try {
      const existing = getState().leads.items.find(
        (lead) => String(lead.id) === String(id)
      );
      await leadService.deleteLead(id);
      return {
        id: String(id),
        leadName: existing
          ? getFullName(existing.firstName, existing.lastName)
          : 'Lead',
      };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete lead.');
    }
  }
);

const initialActivities = storage.get(STORAGE_KEYS.ACTIVITIES, []);

const leadSlice = createSlice({
  name: 'leads',
  initialState: {
    items: [],
    pagination: {
      total: 0,
      page: 1,
      limit: DEFAULT_PAGE_SIZE,
      totalPages: 1,
    },
    dashboardStats: {
      totalLeads: 0,
      newLeads: 0,
      contactedLeads: 0,
      qualifiedLeads: 0,
      convertedLeads: 0,
      lostLeads: 0,
      conversionRate: 0,
      statusBreakdown: {
        New: 0,
        Contacted: 0,
        Qualified: 0,
        Converted: 0,
        Lost: 0,
      },
      recentLeads: [],
      upcomingFollowUps: [],
    },
    selectedLead: null,
    activities: initialActivities,
    loading: false,
    statsLoading: false,
    detailLoading: false,
    submitting: false,
    error: null,
    searchQuery: '',
    statusFilter: 'All',
    sourceFilter: 'All',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    notification: null,
  },
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.pagination.page = 1;
    },
    setStatusFilter(state, action) {
      state.statusFilter = action.payload;
      state.pagination.page = 1;
    },
    setSourceFilter(state, action) {
      state.sourceFilter = action.payload;
      state.pagination.page = 1;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
      state.pagination.page = 1;
    },
    setSortOrder(state, action) {
      state.sortOrder = action.payload;
      state.pagination.page = 1;
    },
    setPage(state, action) {
      state.pagination.page = Math.max(1, Number(action.payload) || 1);
    },
    setPageSize(state, action) {
      state.pagination.limit = Number(action.payload) || DEFAULT_PAGE_SIZE;
      state.pagination.page = 1;
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.statusFilter = 'All';
      state.sourceFilter = 'All';
      state.sortBy = 'createdAt';
      state.sortOrder = 'desc';
      state.pagination.page = 1;
    },
    notify(state, action) {
      state.notification = {
        id: Date.now(),
        type: action.payload.type || 'info',
        message: action.payload.message,
      };
    },
    clearNotification(state) {
      state.notification = null;
    },
    clearLeadError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.leads;
        state.pagination = {
          ...state.pagination,
          ...action.payload.pagination,
        };
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load leads.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: state.error,
        };
      })

      .addCase(fetchDashboardStats.pending, (state) => {
        state.statsLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.dashboardStats = {
          ...state.dashboardStats,
          ...action.payload,
        };
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.error = action.payload || 'Failed to load dashboard statistics.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: state.error,
        };
      })

      .addCase(fetchLeadById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchLeadById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedLead = action.payload;
      })
      .addCase(fetchLeadById.rejected, (state, action) => {
        state.detailLoading = false;
        state.selectedLead = null;
        state.error = action.payload || 'Failed to load lead details.';
      })

      .addCase(createLead.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createLead.fulfilled, (state, action) => {
        state.submitting = false;
        state.items = [action.payload, ...state.items];
        state.pagination.total += 1;

        const activity = createActivityEntry({
          leadId: action.payload.id,
          leadName: getFullName(
            action.payload.firstName,
            action.payload.lastName
          ),
          type: 'created',
          description: `New lead added (${action.payload.source})`,
        });
        state.activities = [activity, ...state.activities].slice(0, 50);
        storage.set(STORAGE_KEYS.ACTIVITIES, state.activities);

        state.notification = {
          id: Date.now(),
          type: 'success',
          message: 'Lead created successfully.',
        };
      })
      .addCase(createLead.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Failed to create lead.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: state.error,
        };
      })

      .addCase(updateLead.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateLead.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload;
        state.items = state.items.map((item) =>
          String(item.id) === String(updated.id) ? updated : item
        );
        state.selectedLead = updated;

        const activity = createActivityEntry({
          leadId: updated.id,
          leadName: getFullName(updated.firstName, updated.lastName),
          type: 'updated',
          description: 'Lead profile details updated',
        });
        state.activities = [activity, ...state.activities].slice(0, 50);
        storage.set(STORAGE_KEYS.ACTIVITIES, state.activities);

        state.notification = {
          id: Date.now(),
          type: 'success',
          message: 'Lead updated successfully.',
        };
      })
      .addCase(updateLead.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Failed to update lead.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: state.error,
        };
      })

      .addCase(updateLeadStatus.fulfilled, (state, action) => {
        const { updatedLead, previousStatus } = action.payload;
        state.items = state.items.map((item) =>
          String(item.id) === String(updatedLead.id) ? updatedLead : item
        );
        if (
          state.selectedLead &&
          String(state.selectedLead.id) === String(updatedLead.id)
        ) {
          state.selectedLead = updatedLead;
        }

        const activity = createActivityEntry({
          leadId: updatedLead.id,
          leadName: getFullName(updatedLead.firstName, updatedLead.lastName),
          type: 'status',
          description: previousStatus
            ? `Status changed from ${previousStatus} to ${updatedLead.status}`
            : `Status updated to ${updatedLead.status}`,
        });
        state.activities = [activity, ...state.activities].slice(0, 50);
        storage.set(STORAGE_KEYS.ACTIVITIES, state.activities);

        state.notification = {
          id: Date.now(),
          type: 'success',
          message: `Lead status updated to "${updatedLead.status}".`,
        };
      })
      .addCase(updateLeadStatus.rejected, (state, action) => {
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: action.payload || 'Failed to update lead status.',
        };
      })

      .addCase(deleteLead.pending, (state) => {
        state.submitting = true;
      })
      .addCase(deleteLead.fulfilled, (state, action) => {
        state.submitting = false;
        const { id, leadName } = action.payload;
        state.items = state.items.filter(
          (item) => String(item.id) !== String(id)
        );
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        if (
          state.selectedLead &&
          String(state.selectedLead.id) === String(id)
        ) {
          state.selectedLead = null;
        }

        const activity = createActivityEntry({
          leadId: id,
          leadName,
          type: 'deleted',
          description: 'Lead removed from pipeline',
        });
        state.activities = [activity, ...state.activities].slice(0, 50);
        storage.set(STORAGE_KEYS.ACTIVITIES, state.activities);

        state.notification = {
          id: Date.now(),
          type: 'success',
          message: 'Lead deleted successfully.',
        };
      })
      .addCase(deleteLead.rejected, (state, action) => {
        state.submitting = false;
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: action.payload || 'Failed to delete lead.',
        };
      });
  },
});

export const {
  setSearchQuery,
  setStatusFilter,
  setSourceFilter,
  setSortBy,
  setSortOrder,
  setPage,
  setPageSize,
  resetFilters,
  notify,
  clearNotification,
  clearLeadError,
} = leadSlice.actions;

export default leadSlice.reducer;
