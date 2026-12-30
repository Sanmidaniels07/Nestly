"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import toast from "react-hot-toast";

import { setFlatDelivery } from "../services/store.services";
import { ApiErrorResponse } from "../types/api";

// Seller: turn the flat delivery price on (a price, 0 = free) or off (null).
export const useSetFlatDelivery = (slug: string) => {
  const queryClient = useQueryClient();

  return useMutation<Awaited<ReturnType<typeof setFlatDelivery>>, AxiosError<ApiErrorResponse>, number | null>({
    mutationFn: (fee) => setFlatDelivery(slug, fee),

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["store", slug] });
      queryClient.invalidateQueries({ queryKey: ["store", "me"] });
      toast.success(response.message);
    },

    onError: (error) => {
      toast.error(error.response?.data.message ?? "Couldn't save the delivery price");
    },
  });
};
