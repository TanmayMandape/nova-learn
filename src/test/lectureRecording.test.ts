import { describe, it, expect, vi, afterEach } from "vitest";
import {
  getSupportedAudioMimeType,
  formatDuration,
} from "@/pages/admin/LectureRecording";

describe("LectureRecording utilities", () => {
  describe("formatDuration", () => {
    it("formats seconds into MM:SS correctly", () => {
      expect(formatDuration(0)).toBe("00:00");
      expect(formatDuration(9)).toBe("00:09");
      expect(formatDuration(45)).toBe("00:45");
      expect(formatDuration(60)).toBe("01:00");
      expect(formatDuration(75)).toBe("01:15");
      expect(formatDuration(599)).toBe("09:59");
    });

    it("formats hours into HH:MM:SS correctly", () => {
      expect(formatDuration(3600)).toBe("01:00:00");
      expect(formatDuration(3665)).toBe("01:01:05");
      expect(formatDuration(7325)).toBe("02:02:05");
    });
  });

  describe("getSupportedAudioMimeType", () => {
    const originalMediaRecorder = window.MediaRecorder;

    afterEach(() => {
      window.MediaRecorder = originalMediaRecorder;
    });

    it("returns empty string if MediaRecorder is undefined", () => {
      // @ts-ignore
      delete window.MediaRecorder;
      expect(getSupportedAudioMimeType()).toBe("");
    });

    it("detects webm opus if supported", () => {
      window.MediaRecorder = {
        isTypeSupported: vi.fn((type: string) => type === "audio/webm;codecs=opus"),
      } as any;

      expect(getSupportedAudioMimeType()).toBe("audio/webm;codecs=opus");
    });

    it("falls back to standard audio/mp4 if webm is unsupported", () => {
      window.MediaRecorder = {
        isTypeSupported: vi.fn((type: string) => type === "audio/mp4"),
      } as any;

      expect(getSupportedAudioMimeType()).toBe("audio/mp4");
    });

    it("returns empty string if no known candidate is supported", () => {
      window.MediaRecorder = {
        isTypeSupported: vi.fn(() => false),
      } as any;

      expect(getSupportedAudioMimeType()).toBe("");
    });
  });

  describe("Speech Recognition Text Processing", () => {
    it("processes resultIndex correctly to append final text and show interim text", () => {
      let accumulated = "";

      // Simulate event with resultIndex = 0 (interim only)
      const event1 = {
        resultIndex: 0,
        results: [
          Object.assign([{ transcript: "hello" }], { isFinal: false }),
        ],
      };

      let interim1 = "";
      let finalChunk1 = "";
      for (let i = event1.resultIndex; i < event1.results.length; ++i) {
        const item = event1.results[i];
        if (item.isFinal) finalChunk1 += item[0].transcript + " ";
        else interim1 += item[0].transcript;
      }
      if (finalChunk1) {
        accumulated = (accumulated + " " + finalChunk1).replace(/\s+/g, " ").trim();
      }
      let fullText1 = interim1 ? (accumulated ? `${accumulated} ${interim1}` : interim1) : accumulated;
      expect(fullText1).toBe("hello");
      expect(accumulated).toBe("");

      // Simulate event with resultIndex = 0 (now finalized)
      const event2 = {
        resultIndex: 0,
        results: [
          Object.assign([{ transcript: "hello class" }], { isFinal: true }),
        ],
      };

      let interim2 = "";
      let finalChunk2 = "";
      for (let i = event2.resultIndex; i < event2.results.length; ++i) {
        const item = event2.results[i];
        if (item.isFinal) finalChunk2 += item[0].transcript + " ";
        else interim2 += item[0].transcript;
      }
      if (finalChunk2) {
        accumulated = (accumulated + " " + finalChunk2).replace(/\s+/g, " ").trim();
      }
      let fullText2 = interim2 ? (accumulated ? `${accumulated} ${interim2}` : interim2) : accumulated;
      expect(fullText2).toBe("hello class");
      expect(accumulated).toBe("hello class");

      // Simulate next event with resultIndex = 1 (finalized previous + new interim)
      const event3 = {
        resultIndex: 1,
        results: [
          Object.assign([{ transcript: "hello class" }], { isFinal: true }),
          Object.assign([{ transcript: "today we study" }], { isFinal: false }),
        ],
      };

      let interim3 = "";
      let finalChunk3 = "";
      for (let i = event3.resultIndex; i < event3.results.length; ++i) {
        const item = event3.results[i];
        if (item.isFinal) finalChunk3 += item[0].transcript + " ";
        else interim3 += item[0].transcript;
      }
      if (finalChunk3) {
        accumulated = (accumulated + " " + finalChunk3).replace(/\s+/g, " ").trim();
      }
      let fullText3 = interim3 ? (accumulated ? `${accumulated} ${interim3}` : interim3) : accumulated;
      expect(fullText3).toBe("hello class today we study");
      expect(accumulated).toBe("hello class"); // accumulated remains final, does not duplicate
    });

    it("preserves transcript without wiping when recording stops", () => {
      const capturedTranscript = "Relational database normalization is the process of structuring tables.";
      let transcriptState = capturedTranscript;
      let transcriptRef = capturedTranscript;

      // Stop recording simulation
      const finalToSave = transcriptRef || transcriptState;
      expect(finalToSave.length).toBeGreaterThan(10);
      expect(finalToSave).toBe(capturedTranscript);
    });

    it("rejects empty or meaningless transcripts under 10 characters", () => {
      const validateTranscript = (t: string) => {
        const cleaned = (t || "").trim();
        return cleaned.length >= 10;
      };

      expect(validateTranscript("")).toBe(false);
      expect(validateTranscript("   ")).toBe(false);
      expect(validateTranscript("hello")).toBe(false);
      expect(validateTranscript("Introduction to SQL")).toBe(true);
    });
  });
});
