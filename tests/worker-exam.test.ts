import { describe, expect, it } from "vitest";
import type { Question } from "@shared/domain/types";
import {
  ANSWER_GRACE_MS, chunk, isAnswerWindowOpen, isExpired, orderByIds, practiceDurationMs, toExamQuestion,
} from "../src/worker/lib/exam";

const END = 1_000_000;

describe("jendela jawaban (butir 3: server memegang waktu)", () => {
  it("menerima jawaban sebelum endsAt", () => {
    expect(isAnswerWindowOpen(END, END - 1)).toBe(true);
  });
  it("masih menerima tepat di endsAt dan sampai batas toleransi 5 detik", () => {
    expect(isAnswerWindowOpen(END, END)).toBe(true);
    expect(isAnswerWindowOpen(END, END + ANSWER_GRACE_MS)).toBe(true);
  });
  it("menolak satu milidetik setelah toleransi", () => {
    expect(isAnswerWindowOpen(END, END + ANSWER_GRACE_MS + 1)).toBe(false);
  });
  it("toleransi 5 detik", () => {
    expect(ANSWER_GRACE_MS).toBe(5000);
  });
  it("finalisasi otomatis tepat saat now >= endsAt", () => {
    expect(isExpired(END, END - 1)).toBe(false);
    expect(isExpired(END, END)).toBe(true);
    expect(isExpired(END, END + 1)).toBe(true);
  });
});

describe("durasi latihan", () => {
  it("sebanding dengan jumlah soal dan dibulatkan ke atas ke menit", () => {
    expect(practiceDurationMs(100, 110, 110)).toBe(100 * 60_000);
    expect(practiceDurationMs(100, 110, 10)).toBe(10 * 60_000); // 9,09 -> 10
  });
  it("minimal satu menit", () => {
    expect(practiceDurationMs(100, 110, 0)).toBe(60_000);
  });
});

const tkp: Question = {
  id: "tkp-001", component: "tkp", topic: "tik", stem: "Soal TKP", explanation: "RAHASIA pembahasan",
  options: [
    { key: "A", text: "a", weight: 5 }, { key: "B", text: "b", weight: 4 }, { key: "C", text: "c", weight: 3 },
    { key: "D", text: "d", weight: 2 }, { key: "E", text: "e", weight: 1 },
  ],
  source: "ai", status: "approved", reference: "RAHASIA referensi", referenceChecked: true, difficulty: 2, createdAt: 1,
};
const tiu: Question = {
  id: "tiu-001", component: "tiu", topic: "figural-analogi", stem: "Soal figural", stemSvg: "<svg viewBox='0 0 1 1'/>",
  explanation: "RAHASIA", correct: "C",
  options: (["A", "B", "C", "D", "E"] as const).map((key) => ({ key, text: `opsi ${key}`, svg: `<svg viewBox='0 0 1 1' id='${key}'/>` })),
  source: "ai", status: "approved", createdAt: 1,
};

describe("toExamQuestion: soal untuk klien saat ujian berjalan", () => {
  it("tidak membocorkan correct, weight, explanation, reference, status", () => {
    for (const q of [tkp, tiu]) {
      const json = JSON.stringify(toExamQuestion(q));
      for (const forbidden of ["correct", "weight", "explanation", "RAHASIA", "reference", "difficulty", "status", "source"]) {
        expect(json).not.toContain(forbidden);
      }
    }
  });
  it("mempertahankan id, komponen, topik, stem, dan opsi", () => {
    const e = toExamQuestion(tkp);
    expect(e).toEqual({
      id: "tkp-001", component: "tkp", topic: "tik", stem: "Soal TKP",
      options: [
        { key: "A", text: "a" }, { key: "B", text: "b" }, { key: "C", text: "c" }, { key: "D", text: "d" }, { key: "E", text: "e" },
      ],
    });
  });
  it("membawa SVG soal dan opsi untuk figural", () => {
    const e = toExamQuestion(tiu);
    expect(e.stemSvg).toBe(tiu.stemSvg);
    expect(e.options.every((o) => typeof o.svg === "string")).toBe(true);
    expect(Object.keys(e.options[0]!).sort()).toEqual(["key", "svg", "text"]);
  });
  it("tidak menambahkan stemSvg bila soal tidak punya", () => {
    expect("stemSvg" in toExamQuestion(tkp)).toBe(false);
  });
});

describe("utilitas", () => {
  it("chunk membagi daftar", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 3)).toEqual([]);
  });
  it("orderByIds mengikuti urutan percobaan dan melewati id yang hilang", () => {
    const items = [{ id: "b" }, { id: "a" }, { id: "c" }];
    expect(orderByIds(["c", "x", "a"], items).map((i) => i.id)).toEqual(["c", "a"]);
  });
});
