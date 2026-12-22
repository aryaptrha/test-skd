// Kontrak bersama klien, Worker, dan skrip. Sumber: docs/ARCHITECTURE.md dan docs/QUESTION-BANK.md.
export type ComponentId = string; // "twk" | "tiu" | "tkp" (nilai dari profil, bukan tipe di kode)
export type OptionKey = "A" | "B" | "C" | "D" | "E";

export type ScoringRule =
  | { kind: "correct-or-zero"; points: number }
  | { kind: "weighted-option"; min: number; max: number };

export interface ComponentConfig {
  id: ComponentId;
  label: string;
  questionCount: number;
  scoring: ScoringRule;
  threshold: number;
  topics: string[];
}

export interface ExamProfile {
  id: string;
  label: string;
  durationMinutes: number;
  components: ComponentConfig[];
  cumulativeThreshold: number;
  tkpUniqueWeights: boolean;
  ui: {
    navigation: "free" | "sequential";
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    flagForReview: boolean;
    confirmFinish: "none" | "single" | "two-step";
    warnAtMinutes: number[];
  };
  formatSource: string;
  verified2026: boolean;
  sourceNote: string;
}

export interface QuestionOption { key: OptionKey; text: string; weight?: number; svg?: string }

export interface Question {
  id: string;
  component: ComponentId;
  topic: string;
  stem: string;
  stemSvg?: string;
  options: QuestionOption[];
  correct?: OptionKey;
  explanation: string;
  difficulty?: 1 | 2 | 3;
  source: "manual" | "ai";
  status: "draft" | "approved" | "rejected";
  reference?: string;
  referenceChecked?: boolean;
  createdAt: number;
}

export type ReviewStatus = "draft" | "approved" | "rejected";

export interface AnswerState {
  questionId: string;
  choice?: OptionKey;
  flagged: boolean;
  timeSpentMs: number;
  updatedAt: number;
}

export interface ComponentResult { score: number; max: number; threshold: number; passed: boolean }
export interface ScoreResult {
  perComponent: Record<ComponentId, ComponentResult>;
  total: number;
  cumulativeThreshold: number;
  passedAll: boolean; // tiap komponen >= ambang DAN total >= kumulatif
}

export interface Attempt {
  id: string;
  profileId: string;
  mode: "simulasi" | "latihan";
  status: "in_progress" | "finished";
  startedAt: number;
  endsAt: number; // epoch ms, ditetapkan server
  finishedAt?: number;
  questionIds: string[];
  result?: ScoreResult;
}

// Soal yang dikirim ke klien saat ujian berjalan: TANPA kunci, bobot, dan pembahasan.
export interface ExamQuestion {
  id: string; component: ComponentId; topic: string; stem: string; stemSvg?: string;
  options: { key: OptionKey; text: string; svg?: string }[];
}
