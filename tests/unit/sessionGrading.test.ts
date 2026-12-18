// @vitest-environment node
import { describe, it, expect } from "vitest";
import { autoGradeSessionQuestion, gradeSessionAttempt, isSessionQuestionAnswered } from "../../utils/functions/autoGrade";

const mcq = { id: 1, description: null, questionType: "MCQ", answerContentType: "TEXT", textQuestion: "?", textAnswer: "Да", falseAnswers: ["Нет"] } as const;
const frq = { id: 2, description: null, questionType: "FRQ", answerContentType: "TEXT", textQuestion: "?", textAnswer: null, falseAnswers: null } as const;
const qi = (id: number, question: number, textAnswer: string | null) => ({ id, question, textAnswer, audioAnswer: null, submitted: false });

describe("isSessionQuestionAnswered", () => {
  it("is false for missing, null and whitespace answers", () => {
    expect(isSessionQuestionAnswered(undefined)).toBe(false);
    expect(isSessionQuestionAnswered(qi(1, 1, null))).toBe(false);
    expect(isSessionQuestionAnswered(qi(1, 1, "  "))).toBe(false);
  });
  it("is true for text or audio answers", () => {
    expect(isSessionQuestionAnswered(qi(1, 1, "a"))).toBe(true);
    expect(isSessionQuestionAnswered({ ...qi(1, 1, null), audioAnswer: "/media/a.webm" })).toBe(true);
  });
});

describe("session grading uses saved answers, not the never-set submitted flag", () => {
  it("grades a saved, unsubmitted MCQ answer case-insensitively", () => {
    expect(autoGradeSessionQuestion(mcq as any, qi(10, 1, " да ")).status).toBe("correct");
    expect(autoGradeSessionQuestion(mcq as any, qi(10, 1, "Нет")).status).toBe("incorrect");
  });
  it("counts answered questions only", () => {
    expect(gradeSessionAttempt([mcq, frq] as any, [qi(10, 1, "Нет"), qi(11, 2, "ответ")])).toEqual({ correctCount: 0, incorrectCount: 1, pendingCount: 1, answeredCount: 2 });
    expect(gradeSessionAttempt([mcq, frq] as any, [qi(10, 1, "да"), qi(11, 2, null)])).toEqual({ correctCount: 1, incorrectCount: 0, pendingCount: 0, answeredCount: 1 });
    expect(gradeSessionAttempt([mcq, frq] as any, [qi(10, 1, null), qi(11, 2, null)])).toEqual({ correctCount: 0, incorrectCount: 0, pendingCount: 0, answeredCount: 0 });
  });
});
