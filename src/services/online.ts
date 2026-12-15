/** Query boundaries for account-backed matching and gifts. Keys always include the current account. */
import { queryOptions } from "@tanstack/react-query";
import { myAssignments } from "@/lib/matching.functions";
import { onlineProblem } from "@/content/online";
export const assignmentsQuery = (userId: string) => queryOptions({
  queryKey: ["assignments", userId],
  queryFn: async () => { const result = await myAssignments(); if (!result.ok) throw new Error(onlineProblem(result.code)); return result.assignments; },
  refetchInterval: 30_000,
});
