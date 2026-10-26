"use client";

import { useQueryClient } from "@tanstack/react-query";
import { memberApi, memberKeys, type DeactivationImpact } from "@/entities/user";

/**
 * Loads a user's work in progress (the deactivation impact) for the role-removal check of the role dialogs; null when
 * it cannot be read (the server checks again on save).
 */
export function useImpactLoader(customerId: number) {
  const client = useQueryClient();
  return (userId: number): Promise<DeactivationImpact | null> =>
    client
      .fetchQuery({
        queryKey: memberKeys.impact(customerId, userId),
        queryFn: () => memberApi.deactivationImpact(customerId, userId),
        staleTime: 30_000,
      })
      .catch(() => null);
}
