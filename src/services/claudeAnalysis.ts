import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface CareNoteAnalysis {
  sentiment: "positive" | "neutral" | "concerning";
  flaggedKeywords: string[];
  riskIndicators: {
    type: string;
    confidence: number;
    detail: string;
  }[];
  requiresImmediateReview: boolean;
  summary: string;
}

export interface RiskAssessment {
  riskType: string;
  severity: number;
  evidence: {
    source: string;
    detail: string;
    timestamp: string;
  }[];
  confidence: number;
  recommendation: string;
}

const CRITICAL_KEYWORDS = [
  "confused",
  "agitated",
  "not eating",
  "refused",
  "fell",
  "unsteady",
  "skin redness",
  "swelling",
  "pain",
  "drowsy",
  "lethargic",
  "not drinking",
  "vomiting",
  "diarrhoea",
  "temperature",
  "breathless",
  "cough",
  "blood",
  "unresponsive",
  "choking",
];

export function extractKeywords(content: string): string[] {
  const lower = content.toLowerCase();
  return CRITICAL_KEYWORDS.filter((keyword) => lower.includes(keyword));
}

export function quickSentiment(
  content: string
): "positive" | "neutral" | "concerning" {
  const lower = content.toLowerCase();
  const concerningWords = [
    "confused",
    "agitated",
    "refused",
    "fell",
    "unsteady",
    "pain",
    "drowsy",
    "lethargic",
    "vomiting",
    "diarrhoea",
    "breathless",
    "deteriorat",
    "worse",
    "decline",
    "not eating",
    "not drinking",
    "unwell",
    "distressed",
  ];
  const positiveWords = [
    "well",
    "good",
    "happy",
    "improved",
    "better",
    "enjoyed",
    "comfortable",
    "settled",
    "cheerful",
    "independent",
    "stable",
    "engaged",
    "smiled",
    "ate well",
    "drank well",
  ];

  const concernCount = concerningWords.filter((w) => lower.includes(w)).length;
  const positiveCount = positiveWords.filter((w) => lower.includes(w)).length;

  if (concernCount > positiveCount) return "concerning";
  if (positiveCount > concernCount) return "positive";
  return "neutral";
}

export async function analyseCareNote(
  noteContent: string,
  residentContext: {
    name: string;
    age: number;
    knownConditions: string[];
    riskLevel: string;
  }
): Promise<CareNoteAnalysis> {
  const keywords = extractKeywords(noteContent);
  const sentiment = quickSentiment(noteContent);

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are a clinical care note analyst for UK care homes. Analyse the following care note for a resident and return a JSON response.

The resident is ${residentContext.name}, aged ${residentContext.age}, with known conditions: ${residentContext.knownConditions.join(", ") || "none documented"}.
Current risk level: ${residentContext.riskLevel}.

Return ONLY valid JSON in this exact format:
{
  "sentiment": "positive" | "neutral" | "concerning",
  "flaggedKeywords": ["keyword1", "keyword2"],
  "riskIndicators": [
    {
      "type": "dehydration|infection|fall|medication|pressure_sore|deterioration|uti",
      "confidence": 0.0-1.0,
      "detail": "Brief explanation"
    }
  ],
  "requiresImmediateReview": true|false,
  "summary": "One-sentence summary of key clinical observations"
}

Focus on:
- Signs of dehydration (reduced fluid intake, confusion, dry mouth)
- Infection indicators (temperature, confusion, behavioural change, reduced appetite)
- Fall risk (unsteadiness, dizziness, near misses)
- Pressure sore risk (reduced mobility, skin changes)
- UTI patterns (confusion + reduced fluids + urinary mentions)
- Medication concerns (refusal, side effects, omissions)
- General deterioration patterns

Use NHS clinical standards and NEWS2 scoring context where relevant.
Be pragmatic - only flag genuine concerns, not routine observations.`,
      messages: [
        {
          role: "user",
          content: `Analyse this care note:\n\n"${noteContent}"`,
        },
      ],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        sentiment: parsed.sentiment || sentiment,
        flaggedKeywords: [
          ...new Set([...keywords, ...(parsed.flaggedKeywords || [])]),
        ],
        riskIndicators: parsed.riskIndicators || [],
        requiresImmediateReview: parsed.requiresImmediateReview || false,
        summary: parsed.summary || "",
      };
    }
  } catch (error) {
    console.error("Claude API error during care note analysis:", error);
  }

  // Fallback to local analysis if API fails
  return {
    sentiment,
    flaggedKeywords: keywords,
    riskIndicators: [],
    requiresImmediateReview: keywords.length >= 3,
    summary: "Automated keyword analysis (AI analysis unavailable)",
  };
}

export async function runRiskAssessment(residentData: {
  name: string;
  age: number;
  knownConditions: string[];
  currentRiskLevel: string;
  careNotes: { content: string; timestamp: string; noteType: string }[];
  medications: {
    name: string;
    status: string;
    administeredAt: string;
    notes: string | null;
  }[];
  fluidIntakes: { amountMl: number; timestamp: string; type: string }[];
  mobilityLogs: {
    mobilityLevel: string;
    fallRisk: number;
    timestamp: string;
    notes: string | null;
  }[];
  vitals: {
    temperature: number | null;
    bloodPressureSystolic: number | null;
    bloodPressureDiastolic: number | null;
    heartRate: number | null;
    oxygenSaturation: number | null;
    respiratoryRate: number | null;
    newsScore: number | null;
    timestamp: string;
  }[];
  incidents: {
    type: string;
    description: string;
    severity: string;
    timestamp: string;
    hospitalTransfer: boolean;
  }[];
}): Promise<RiskAssessment[]> {
  const systemPrompt = `You are a senior clinical risk assessor for UK care homes, trained in NHS clinical standards, NEWS2 scoring, and the prevention of avoidable hospital admissions.

You are assessing ${residentData.name}, aged ${residentData.age}.
Known conditions: ${residentData.knownConditions.join(", ") || "none documented"}.
Current risk level: ${residentData.currentRiskLevel}.

ASSESSMENT FRAMEWORK:

1. DEHYDRATION RISK
   - Check fluid intake trends (target: 1500ml/day minimum)
   - Look for mentions of confusion, dry mouth, reduced urine output in care notes
   - Check for vomiting/diarrhoea episodes
   - Higher risk if on diuretics or in warm weather

2. INFECTION RISK (including UTI)
   - New confusion or behavioural change in notes
   - Temperature changes in vitals
   - Reduced appetite or food refusal mentions
   - UTI-specific: confusion + reduced fluids + any urinary mentions
   - Chest infection: new cough, breathlessness, crackles

3. FALL RISK
   - Mobility level changes/decline
   - Medication changes affecting balance (sedatives, antihypertensives)
   - Recent near-miss or fall incidents
   - Mentions of unsteadiness, dizziness, weakness in notes

4. PRESSURE SORE RISK
   - Reduced mobility or becoming more bedbound
   - Weight loss mentions
   - Gaps in repositioning schedule
   - Existing skin integrity concerns in notes

5. MEDICATION CONCERNS
   - Refused or omitted doses (pattern, not isolated)
   - New side effects mentioned in notes
   - PRN medication usage patterns
   - Polypharmacy interactions

6. GENERAL DETERIORATION
   - NEWS2 score trends (if vitals available)
   - Declining functional ability
   - Weight/appetite changes
   - Social withdrawal or mood changes
   - Multiple low-level concerns combining

Return ONLY valid JSON as an array of risk assessments:
[
  {
    "riskType": "dehydration|infection|fall|medication|pressure_sore|deterioration|uti",
    "severity": 1-10,
    "evidence": [
      {
        "source": "care_note|medication|fluid_intake|mobility|vitals|incident",
        "detail": "Specific observation",
        "timestamp": "ISO timestamp"
      }
    ],
    "confidence": 0.0-1.0,
    "recommendation": "Clear, actionable recommendation in plain language for care staff"
  }
]

IMPORTANT GUIDELINES:
- Only return risks with severity >= 3 (avoid alarm fatigue)
- Be specific in evidence - cite actual data points
- Recommendations must be actionable by care staff, not clinical jargon
- Consider the cumulative effect of multiple low-level indicators
- Reference NEWS2 scoring when vitals data supports it
- Consider the resident's known conditions when assessing risk
- If data is insufficient for assessment, note this in the recommendation
- Return an empty array [] if no significant risks are identified`;

  const dataPayload = `RESIDENT DATA FOR LAST 72 HOURS:

CARE NOTES (${residentData.careNotes.length} entries):
${residentData.careNotes.map((n) => `[${n.timestamp}] (${n.noteType}) ${n.content}`).join("\n")}

MEDICATIONS (${residentData.medications.length} records):
${residentData.medications.map((m) => `[${m.administeredAt}] ${m.name} - ${m.status}${m.notes ? ` (${m.notes})` : ""}`).join("\n")}

FLUID INTAKE (${residentData.fluidIntakes.length} records):
${residentData.fluidIntakes.map((f) => `[${f.timestamp}] ${f.amountMl}ml ${f.type}`).join("\n")}
Daily totals: ${calculateDailyFluidTotals(residentData.fluidIntakes)}

MOBILITY LOGS (${residentData.mobilityLogs.length} records):
${residentData.mobilityLogs.map((m) => `[${m.timestamp}] Level: ${m.mobilityLevel}, Fall Risk: ${m.fallRisk}/5${m.notes ? ` - ${m.notes}` : ""}`).join("\n")}

VITALS (${residentData.vitals.length} records):
${residentData.vitals.map((v) => `[${v.timestamp}] Temp: ${v.temperature ?? "N/A"}°C, BP: ${v.bloodPressureSystolic ?? "N/A"}/${v.bloodPressureDiastolic ?? "N/A"}, HR: ${v.heartRate ?? "N/A"}, SpO2: ${v.oxygenSaturation ?? "N/A"}%, RR: ${v.respiratoryRate ?? "N/A"}, NEWS2: ${v.newsScore ?? "N/A"}`).join("\n")}

INCIDENTS (${residentData.incidents.length} records):
${residentData.incidents.map((i) => `[${i.timestamp}] ${i.type} (${i.severity}) - ${i.description}${i.hospitalTransfer ? " [HOSPITAL TRANSFER]" : ""}`).join("\n")}`;

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Please assess the following resident data and identify any health risks:\n\n${dataPayload}`,
        },
      ],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as RiskAssessment[];
    }
  } catch (error) {
    console.error("Claude API error during risk assessment:", error);

    if (error instanceof Anthropic.RateLimitError) {
      console.error("Rate limited by Claude API, will retry on next cycle");
    }
  }

  // Fallback: basic rule-based assessment
  return runBasicRiskAssessment(residentData);
}

function calculateDailyFluidTotals(
  intakes: { amountMl: number; timestamp: string }[]
): string {
  const daily: Record<string, number> = {};
  for (const intake of intakes) {
    const day = intake.timestamp.split("T")[0];
    daily[day] = (daily[day] || 0) + intake.amountMl;
  }
  return Object.entries(daily)
    .map(([day, total]) => `${day}: ${total}ml`)
    .join(", ");
}

function runBasicRiskAssessment(residentData: {
  fluidIntakes: { amountMl: number; timestamp: string }[];
  medications: { status: string }[];
  mobilityLogs: { fallRisk: number; mobilityLevel: string }[];
  vitals: { newsScore: number | null }[];
  careNotes: { content: string }[];
}): RiskAssessment[] {
  const risks: RiskAssessment[] = [];

  // Basic dehydration check
  const totalFluid = residentData.fluidIntakes.reduce(
    (sum, f) => sum + f.amountMl,
    0
  );
  const daysOfData = Math.max(
    1,
    new Set(residentData.fluidIntakes.map((f) => f.timestamp.split("T")[0]))
      .size
  );
  const avgDailyFluid = totalFluid / daysOfData;

  if (avgDailyFluid < 1000 && residentData.fluidIntakes.length > 0) {
    risks.push({
      riskType: "dehydration",
      severity: avgDailyFluid < 500 ? 8 : 6,
      evidence: [
        {
          source: "fluid_intake",
          detail: `Average daily fluid intake is ${Math.round(avgDailyFluid)}ml (target: 1500ml)`,
          timestamp: new Date().toISOString(),
        },
      ],
      confidence: 0.7,
      recommendation: `Fluid intake is below recommended levels. Increase fluid offering frequency and document intake carefully. Consider involving GP if intake doesn't improve within 24 hours.`,
    });
  }

  // Basic medication concern check
  const refusedMeds = residentData.medications.filter(
    (m) => m.status === "refused" || m.status === "omitted"
  );
  if (refusedMeds.length >= 3) {
    risks.push({
      riskType: "medication",
      severity: 5,
      evidence: [
        {
          source: "medication",
          detail: `${refusedMeds.length} medications refused/omitted in the last 72 hours`,
          timestamp: new Date().toISOString(),
        },
      ],
      confidence: 0.6,
      recommendation:
        "Multiple medication refusals detected. Review with the resident and consider GP consultation for medication review.",
    });
  }

  // Basic fall risk check
  const highFallRisk = residentData.mobilityLogs.filter(
    (m) => m.fallRisk >= 4
  );
  if (highFallRisk.length > 0) {
    risks.push({
      riskType: "fall",
      severity: 6,
      evidence: [
        {
          source: "mobility",
          detail: `Fall risk score of ${highFallRisk[0].fallRisk}/5 recorded`,
          timestamp: new Date().toISOString(),
        },
      ],
      confidence: 0.7,
      recommendation:
        "High fall risk identified. Ensure call bell is within reach, review footwear, and consider physiotherapy referral.",
    });
  }

  return risks;
}
