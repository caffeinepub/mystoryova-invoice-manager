import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Invoice } from "../backend";
import { useActor } from "./useActor";

export function useInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInvoices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useInvoice(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice>({
    queryKey: ["invoice", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) throw new Error("No id");
      return actor.getInvoice(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery<{
    total: bigint;
    revenue: number;
    pending: bigint;
    paid: bigint;
  }>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor)
        return {
          total: BigInt(0),
          revenue: 0,
          pending: BigInt(0),
          paid: BigInt(0),
        };
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useNextInvoiceNumber() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["nextInvoiceNumber"],
    queryFn: async () => {
      if (!actor) return "INV-0001";
      return actor.getNextInvoiceNumber();
    },
    enabled: !!actor && !isFetching,
    staleTime: 0,
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (invoice: Invoice) => {
      if (!actor) throw new Error("No actor");
      return actor.createInvoice(invoice);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["nextInvoiceNumber"] });
    },
  });
}

export function useUpdateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, invoice }: { id: bigint; invoice: Invoice }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateInvoice(id, invoice);
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", id.toString()] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useDeleteInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteInvoice(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
