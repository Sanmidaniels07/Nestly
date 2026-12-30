"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getFinanceOrders, getFinanceSummary } from "../services/admin-finance.services";
import { FinanceRange } from "../types/admin-finance";

// Admin "Money": what Nestly's Paystack balance is made of.
export const useFinanceSummary = () =>
  useQuery({
    queryKey: ["admin", "finance", "summary"],
    queryFn: getFinanceSummary,
    select: (response) => response.data,
  });

// Admin "Money": every paid order's breakdown.
export const useFinanceOrders = (params: { page: number; search?: string; range: FinanceRange }) =>
  useQuery({
    queryKey: ["admin", "finance", "orders", params],
    queryFn: () => getFinanceOrders(params),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });
