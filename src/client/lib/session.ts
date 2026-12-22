import type { ExamProfile } from "@shared/domain/types";
import { api, type AttemptPayload, type StartParams } from "./api";
import { lsGet, lsSet } from "./storage";
import { useExam } from "../store/exam";

const profileKey = (id: string) => `skd:profile:${id}`;
const mem = new Map<string, ExamProfile>();

/** Profil jarang berubah: simpan di memori dan localStorage agar layar ujian bisa dibuka tanpa jaringan. */
export async function loadProfile(id: string): Promise<ExamProfile> {
  const hit = mem.get(id);
  if (hit) return hit;
  try {
    const p = await api.getProfile(id);
    mem.set(id, p);
    lsSet(profileKey(id), p);
    return p;
  } catch (e) {
    const cached = lsGet<ExamProfile>(profileKey(id));
    if (cached) { mem.set(id, cached); return cached; }
    throw e;
  }
}

/** Selisih jam server terhadap klien, memakai titik tengah permintaan untuk mengurangi bias latensi. */
export function offsetFrom(serverNow: number, t0: number, t1: number): number {
  return serverNow - (t0 + t1) / 2;
}

export const instantKey = (attemptId: string) => `skd:instant:${attemptId}`;

/** Muat percobaan ke store ujian. Dipakai oleh halaman mulai dan layar ujian. */
export async function openAttemptInStore(
  fetcher: () => Promise<AttemptPayload>,
): Promise<AttemptPayload> {
  const t0 = Date.now();
  const payload = await fetcher();
  const t1 = Date.now();
  const profile = await loadProfile(payload.attempt.profileId);
  useExam.getState().init(payload, profile, offsetFrom(payload.serverNow, t0, t1));
  return payload;
}

export async function startAndOpen(params: StartParams): Promise<string> {
  const payload = await openAttemptInStore(() => api.startAttempt(params));
  return payload.attempt.id;
}
