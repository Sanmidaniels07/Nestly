import { api } from "../lib/axios";
import { ApiResponse } from "../types/api";
import {
  BuyerInvitesResponse,
  Lead,
  LeadImportResult,
  LeadImportRow,
  LeadInput,
  LeadPlatform,
  LeadsResponse,
  LeadStage,
  LeadTemplate,
  LeadUpdate,
  MyVendorInvites,
  PublicVendorInvite,
  VendorInvite,
} from "../types/vendor-invite";

// ---- Invite your vendor (buyers) ----

export const createVendorInvite = async (body: { vendorLabel?: string; showName?: boolean }) =>
  (await api.post<ApiResponse<VendorInvite>>("/vendor-invites", body)).data;

export const getMyVendorInvites = async () => (await api.get<ApiResponse<MyVendorInvites>>("/vendor-invites/me")).data;

export const updateVendorInvite = async (id: string, body: { vendorLabel?: string | null; showName?: boolean }) =>
  (await api.patch<ApiResponse<VendorInvite>>(`/vendor-invites/${id}`, body)).data;

export const deleteVendorInvite = async (id: string) => (await api.delete<ApiResponse<null>>(`/vendor-invites/${id}`)).data;

export const getPublicVendorInvite = async (code: string) =>
  (await api.get<ApiResponse<PublicVendorInvite>>(`/vendor-invites/code/${encodeURIComponent(code)}`)).data;

// ---- Admin -> Leads ----

export interface LeadFilters {
  stage?: LeadStage;
  platform?: LeadPlatform;
  q?: string;
  followUpDue?: boolean;
  page?: number;
}

export const getLeads = async (filters: LeadFilters) =>
  (await api.get<ApiResponse<LeadsResponse>>("/admin/leads", { params: { ...filters, followUpDue: filters.followUpDue ? "true" : undefined } })).data;

export const createLead = async (body: LeadInput) => (await api.post<ApiResponse<Lead>>("/admin/leads", body)).data;

export const importLeads = async (rows: LeadImportRow[]) =>
  (await api.post<ApiResponse<LeadImportResult>>("/admin/leads/import", { rows })).data;

export const updateLead = async (id: string, body: LeadUpdate) => (await api.patch<ApiResponse<Lead>>(`/admin/leads/${id}`, body)).data;

export const deleteLead = async (id: string) => (await api.delete<ApiResponse<null>>(`/admin/leads/${id}`)).data;

export const getLeadTemplates = async () => (await api.get<ApiResponse<LeadTemplate[]>>("/admin/leads/templates")).data;

export const createLeadTemplate = async (body: { name: string; body: string }) =>
  (await api.post<ApiResponse<LeadTemplate>>("/admin/leads/templates", body)).data;

export const updateLeadTemplate = async (id: string, body: { name?: string; body?: string; isActive?: boolean }) =>
  (await api.patch<ApiResponse<LeadTemplate>>(`/admin/leads/templates/${id}`, body)).data;

export const deleteLeadTemplate = async (id: string) => (await api.delete<ApiResponse<null>>(`/admin/leads/templates/${id}`)).data;

export const getBuyerInvites = async (page = 1) =>
  (await api.get<ApiResponse<BuyerInvitesResponse>>("/admin/leads/buyer-invites", { params: { page } })).data;
