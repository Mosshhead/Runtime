import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type AnalyzePaperRequest } from "@shared/routes";

export function usePapers() {
  return useQuery({
    queryKey: [api.papers.list.path],
    queryFn: async () => {
      const res = await fetch(api.papers.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch papers");
      return api.papers.list.responses[200].parse(await res.json());
    },
  });
}

export function usePaper(id: number) {
  return useQuery({
    queryKey: [api.papers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.papers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch paper");
      return api.papers.get.responses[200].parse(await res.json());
    },
    enabled: !isNaN(id),
  });
}

export function useAnalyzePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AnalyzePaperRequest) => {
      const validated = api.papers.analyze.input.parse(data);
      const res = await fetch(api.papers.analyze.path, {
        method: api.papers.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.papers.analyze.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Analysis failed. Please try again.");
      }
      return api.papers.analyze.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.papers.list.path] });
    },
  });
}

export function useDeletePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.papers.delete.path, { id });
      const res = await fetch(url, {
        method: api.papers.delete.method,
        credentials: "include",
      });
      
      if (!res.ok && res.status !== 404) {
        throw new Error("Failed to delete paper");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.papers.list.path] });
    },
  });
}

export function useAnalyzeFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await fetch("/api/analyze-file", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "File analysis failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.papers.list.path] });
    },
  });
}
