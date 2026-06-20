"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Mic, MicOff, Send, Search, AlertTriangle, CheckCircle } from "lucide-react";

interface Resident {
  id: string;
  firstName: string;
  lastName: string;
  roomNumber: string;
  riskLevel: string;
}

interface SubmitResult {
  note: any;
  immediateFlags: {
    sentiment: string;
    keywords: string[];
    flagged: boolean;
    message: string | null;
  };
}

const riskDot: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#16A34A",
};

export default function NewCareNotePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
  const [residentSearch, setResidentSearch] = useState("");
  const [showResidentList, setShowResidentList] = useState(false);
  const [noteType, setNoteType] = useState("daily");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/residents")
        .then((r) => r.json())
        .then(setResidents);
    }
  }, [status, router]);

  const filteredResidents = residents.filter((r) =>
    `${r.firstName} ${r.lastName} ${r.roomNumber}`
      .toLowerCase()
      .includes(residentSearch.toLowerCase())
  );

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-GB";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setContent((prev) => prev + transcript);
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const handleSubmit = async () => {
    if (!selectedResident || !content.trim()) return;

    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/care-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          residentId: selectedResident.id,
          noteType,
          content: content.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setContent("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const noteTypes = [
    { value: "daily", label: "Daily" },
    { value: "observation", label: "Observation" },
    { value: "handover", label: "Handover" },
    { value: "incident", label: "Incident" },
    { value: "family", label: "Family" },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Resident Selector */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium" style={{ color: "#374151" }}>
          Resident
        </label>
        <div className="relative">
          {selectedResident ? (
            <div
              className="flex items-center justify-between rounded-lg border bg-white p-3"
              style={{ borderColor: "#E5E7EB" }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: riskDot[selectedResident.riskLevel] || "#D1D5DB" }}
                />
                <div>
                  <p className="text-[14px] font-medium" style={{ color: "#111827" }}>
                    {selectedResident.firstName} {selectedResident.lastName}
                  </p>
                  <p className="text-[12px]" style={{ color: "#9CA3AF" }}>
                    Room {selectedResident.roomNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedResident(null);
                  setShowResidentList(true);
                }}
                className="text-[13px] font-medium hover:underline"
                style={{ color: "#1B2A4A" }}
              >
                Change
              </button>
            </div>
          ) : (
            <div>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: "#9CA3AF" }}
                />
                <input
                  type="text"
                  placeholder="Search for resident..."
                  value={residentSearch}
                  onChange={(e) => {
                    setResidentSearch(e.target.value);
                    setShowResidentList(true);
                  }}
                  onFocus={() => setShowResidentList(true)}
                  className="h-10 w-full rounded-lg border pl-9 pr-3 text-[14px]"
                  style={{ borderColor: "#E5E7EB", color: "#374151" }}
                />
              </div>
              {showResidentList && (
                <div
                  className="mt-1 max-h-52 overflow-y-auto rounded-lg border bg-white"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  {filteredResidents.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setSelectedResident(r);
                        setShowResidentList(false);
                        setResidentSearch("");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F9FAFB]"
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: riskDot[r.riskLevel] || "#D1D5DB" }}
                      />
                      <span className="text-[14px] font-medium" style={{ color: "#111827" }}>
                        {r.firstName} {r.lastName}
                      </span>
                      <span className="text-[12px]" style={{ color: "#9CA3AF" }}>
                        Room {r.roomNumber}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Note Type */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium" style={{ color: "#374151" }}>
          Note Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {noteTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setNoteType(type.value)}
              className="rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors"
              style={
                noteType === type.value
                  ? { backgroundColor: "#1B2A4A", color: "#FFFFFF", borderColor: "#1B2A4A" }
                  : { borderColor: "#E5E7EB", color: "#6B7280" }
              }
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-medium" style={{ color: "#374151" }}>
            Care Note
          </label>
          <button
            onClick={toggleRecording}
            className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors"
            style={
              isRecording
                ? { backgroundColor: "#FEE2E2", color: "#DC2626", borderColor: "#FEE2E2" }
                : { borderColor: "#E5E7EB", color: "#6B7280" }
            }
          >
            {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {isRecording ? "Stop" : "Voice"}
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Enter care note details..."
          rows={8}
          className="w-full rounded-lg border p-4 text-[15px] leading-relaxed resize-none"
          style={{ borderColor: "#E5E7EB", color: "#374151" }}
        />
        <p className="text-[12px]" style={{ color: "#9CA3AF" }}>
          {content.length} characters
        </p>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!selectedResident || !content.trim() || submitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[14px] font-medium text-white transition-colors disabled:opacity-50"
        style={{ backgroundColor: "#1B2A4A" }}
      >
        <Send className="h-4 w-4" />
        {submitting ? "Submitting..." : "Submit Care Note"}
      </button>

      {/* Result Feedback */}
      {result && (
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: result.immediateFlags.flagged ? "#D97706" : "#16A34A",
            backgroundColor: result.immediateFlags.flagged ? "#FFFBEB" : "#F0FDF4",
          }}
        >
          <div className="flex items-center gap-2">
            {result.immediateFlags.flagged ? (
              <AlertTriangle className="h-4 w-4" style={{ color: "#D97706" }} />
            ) : (
              <CheckCircle className="h-4 w-4" style={{ color: "#16A34A" }} />
            )}
            <span className="text-[14px] font-medium" style={{ color: "#111827" }}>
              {result.immediateFlags.flagged
                ? "Note Flagged for Review"
                : "Note Submitted Successfully"}
            </span>
          </div>
          {result.immediateFlags.message && (
            <p className="mt-1.5 text-[13px]" style={{ color: "#6B7280" }}>
              {result.immediateFlags.message}
            </p>
          )}
          {result.immediateFlags.keywords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {result.immediateFlags.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded px-2 py-0.5 text-[12px] font-medium"
                  style={{ backgroundColor: "#FEF3C7", color: "#D97706" }}
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
