import { AxiosError } from "axios";

/**
 * The server's message when a seller's delivery price changed after the
 * buyer chose it (checkout answers 409 "Delivery from ... is now ..."), or
 * null for any other error.
 */
export const deliveryPriceChanged = (error: unknown): string | null => {
  const response = (error as AxiosError<{ message?: string }>)?.response;
  const message = response?.data?.message ?? "";
  return response?.status === 409 && message.startsWith("Delivery from") ? message : null;
};
