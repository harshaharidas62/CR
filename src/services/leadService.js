import axiosInstance from './axiosInstance';
import { normalizeLead } from '../utils/leadMapper';

export const leadService = {
  async fetchLeads(params = {}) {
    const queryParams = {
      page: params.page || 1,
      limit: params.limit || 8,
      sortBy: params.sortBy || 'createdAt',
      sortOrder: params.sortOrder || 'desc',
    };

    if (params.search?.trim()) {
      queryParams.search = params.search.trim();
    }
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }
    if (params.source && params.source !== 'All') {
      queryParams.source = params.source;
    }

    const { data } = await axiosInstance.get('/leads', { params: queryParams });
    const payload = data.data || {};

    return {
      leads: Array.isArray(payload.leads)
        ? payload.leads.map(normalizeLead)
        : [],
      pagination: payload.pagination || {
        total: 0,
        page: 1,
        limit: queryParams.limit,
        totalPages: 1,
      },
    };
  },

  async fetchLeadById(id) {
    const { data } = await axiosInstance.get(`/leads/${id}`);
    return normalizeLead(data.data);
  },

  async createLead(leadData) {
    const payload = {
      firstName: leadData.firstName.trim(),
      lastName: leadData.lastName.trim(),
      email: leadData.email.trim().toLowerCase(),
      phone: leadData.phone.trim(),
      company: leadData.company?.trim() || '',
      source: leadData.source || 'Website',
      status: leadData.status || 'New',
      followUpDate: leadData.followUpDate || null,
      notes: leadData.notes?.trim() || '',
    };

    const { data } = await axiosInstance.post('/leads', payload);
    return normalizeLead(data.data);
  },

  async updateLead(id, leadData) {
    const payload = {
      ...(leadData.firstName !== undefined
        ? { firstName: leadData.firstName.trim() }
        : {}),
      ...(leadData.lastName !== undefined
        ? { lastName: leadData.lastName.trim() }
        : {}),
      ...(leadData.email !== undefined
        ? { email: leadData.email.trim().toLowerCase() }
        : {}),
      ...(leadData.phone !== undefined
        ? { phone: leadData.phone.trim() }
        : {}),
      ...(leadData.company !== undefined
        ? { company: leadData.company.trim() }
        : {}),
      ...(leadData.source !== undefined ? { source: leadData.source } : {}),
      ...(leadData.status !== undefined ? { status: leadData.status } : {}),
      ...(leadData.followUpDate !== undefined
        ? { followUpDate: leadData.followUpDate || null }
        : {}),
      ...(leadData.notes !== undefined
        ? { notes: leadData.notes.trim() }
        : {}),
    };

    const { data } = await axiosInstance.put(`/leads/${id}`, payload);
    return normalizeLead(data.data);
  },

  async updateLeadStatus(id, status) {
    const { data } = await axiosInstance.patch(`/leads/${id}/status`, {
      status,
    });
    return normalizeLead(data.data);
  },

  async deleteLead(id) {
    const { data } = await axiosInstance.delete(`/leads/${id}`);
    return data.data?.id || id;
  },

  async fetchDashboardStats() {
    const { data } = await axiosInstance.get('/dashboard/stats');
    const stats = data.data || {};
    return {
      ...stats,
      recentLeads: Array.isArray(stats.recentLeads)
        ? stats.recentLeads.map(normalizeLead)
        : [],
      upcomingFollowUps: Array.isArray(stats.upcomingFollowUps)
        ? stats.upcomingFollowUps.map(normalizeLead)
        : [],
    };
  },
};
