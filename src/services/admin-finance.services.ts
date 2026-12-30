import { api } from "../lib/axios";
import { ApiResponse } from "../types/api";
import { FinanceOrdersResult, FinanceRange, FinanceSummary } from "../types/admin-finance";

export const getFinanceSummary = async () => {
  const response = await api.get<ApiResponse<FinanceSummary>>("/admin/finance/summary");
  return response.data;
};

export const getFinanceOrders = async (params: { page: number; search?: string; range: FinanceRange }) => {
  const response = await api.get<ApiResponse<FinanceOrdersResult>>("/admin/finance/orders", {
    params: {
      page: params.page,
      limit: 20,
      search: params.search || undefined,
      days: params.range === "all" ? undefined : params.range,
    },
  });
  return response.data;
};
