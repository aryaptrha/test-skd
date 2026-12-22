import { useQuery } from "@tanstack/react-query";
import { api, DEFAULT_PROFILE_ID } from "./api";
import { loadProfile } from "./session";

export const useProfile = (id: string = DEFAULT_PROFILE_ID) =>
  useQuery({ queryKey: ["profile", id], queryFn: () => loadProfile(id), staleTime: Infinity });

export const useAttempts = () =>
  useQuery({ queryKey: ["attempts"], queryFn: () => api.listAttempts(), staleTime: 5_000 });
