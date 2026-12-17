import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = import.meta.env.VITE_APP_API_BACKEND_URL;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (data.status === "error") {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export function useOpenGigs(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== "All") params.set("category", filters.category);
  if (filters.search) params.set("search", filters.search);
  if (filters.minBudget) params.set("minBudget", filters.minBudget);

  return useQuery({
    queryKey: ["openGigs", filters],
    queryFn: () => apiFetch(`/api/gigs?${params.toString()}`).then((d) => d.gigs),
  });
}

export function useUserGigs() {
  return useQuery({
    queryKey: ["userGigs"],
    queryFn: () => apiFetch("/api/getusergigs").then((d) => d.gigs),
  });
}

export function useUserBids() {
  return useQuery({
    queryKey: ["userBids"],
    queryFn: () => apiFetch("/api/getuserbids").then((d) => d.bids),
  });
}

export function useGigBids(gigId) {
  return useQuery({
    queryKey: ["gigBids", gigId],
    queryFn: () => apiFetch(`/api/bids/${gigId}`).then((d) => d.bids),
    enabled: Boolean(gigId),
  });
}

export function useCreateGig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      apiFetch("/api/gigs", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userGigs"] });
      qc.invalidateQueries({ queryKey: ["openGigs"] });
    },
  });
}

export function usePlaceBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      apiFetch("/api/bids", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openGigs"] });
      qc.invalidateQueries({ queryKey: ["userBids"] });
    },
  });
}

export function useOfferBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bidId) => apiFetch(`/api/bids/${bidId}/offer`, { method: "PATCH" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userGigs"] });
      qc.invalidateQueries({ queryKey: ["gigBids"] });
    },
  });
}

export function useRespondOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bidId, action }) =>
      apiFetch(`/api/bids/${bidId}/respond`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userBids"] });
      qc.invalidateQueries({ queryKey: ["openGigs"] });
    },
  });
}

export function useSubmitDeliverable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ gigId, deliverableUrl, deliverableNote }) =>
      apiFetch(`/api/gigs/${gigId}/submit`, {
        method: "PATCH",
        body: JSON.stringify({ deliverableUrl, deliverableNote }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userBids"] }),
  });
}

export function useCompleteGig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (gigId) => apiFetch(`/api/gigs/${gigId}/complete`, { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userGigs"] }),
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      apiFetch("/api/reviews", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userGigs"] });
      qc.invalidateQueries({ queryKey: ["userBids"] });
    },
  });
}
