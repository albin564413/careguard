export interface NEWS2Input {
  respiratoryRate: number;
  spo2: number;
  onSupplementalOxygen: boolean;
  temperature: number;
  systolicBP: number;
  heartRate: number;
  consciousnessLevel: "A" | "V" | "P" | "U";
}

export interface NEWS2Result {
  totalScore: number;
  breakdown: {
    respiratoryRate: number;
    spo2: number;
    supplementalOxygen: number;
    temperature: number;
    systolicBP: number;
    heartRate: number;
    consciousness: number;
  };
  interpretation: string;
  clinicalResponse: string;
}

function scoreRespiratoryRate(rr: number): number {
  if (rr <= 8) return 3;
  if (rr <= 11) return 1;
  if (rr <= 20) return 0;
  if (rr <= 24) return 2;
  return 3; // >= 25
}

function scoreSpO2Scale1(spo2: number): number {
  if (spo2 <= 91) return 3;
  if (spo2 <= 93) return 2;
  if (spo2 <= 95) return 1;
  return 0; // >= 96
}

function scoreSupplementalOxygen(on: boolean): number {
  return on ? 2 : 0;
}

function scoreTemperature(temp: number): number {
  if (temp <= 35.0) return 3;
  if (temp <= 36.0) return 1;
  if (temp <= 38.0) return 0;
  if (temp <= 39.0) return 1;
  return 2; // >= 39.1
}

function scoreSystolicBP(sbp: number): number {
  if (sbp <= 90) return 3;
  if (sbp <= 100) return 2;
  if (sbp <= 110) return 1;
  if (sbp <= 219) return 0;
  return 3; // >= 220
}

function scoreHeartRate(hr: number): number {
  if (hr <= 40) return 3;
  if (hr <= 50) return 1;
  if (hr <= 90) return 0;
  if (hr <= 110) return 1;
  if (hr <= 130) return 2;
  return 3; // >= 131
}

function scoreConsciousness(level: "A" | "V" | "P" | "U"): number {
  return level === "A" ? 0 : 3;
}

export function calculateNEWS2(input: NEWS2Input): NEWS2Result {
  const breakdown = {
    respiratoryRate: scoreRespiratoryRate(input.respiratoryRate),
    spo2: scoreSpO2Scale1(input.spo2),
    supplementalOxygen: scoreSupplementalOxygen(input.onSupplementalOxygen),
    temperature: scoreTemperature(input.temperature),
    systolicBP: scoreSystolicBP(input.systolicBP),
    heartRate: scoreHeartRate(input.heartRate),
    consciousness: scoreConsciousness(input.consciousnessLevel),
  };

  const totalScore = Object.values(breakdown).reduce((sum, v) => sum + v, 0);

  let interpretation: string;
  let clinicalResponse: string;

  if (totalScore >= 7) {
    interpretation = "High clinical risk (emergency)";
    clinicalResponse =
      "Urgent or emergency response. Continuous monitoring of vital signs. Competency of responding team to include critical care outreach. Consider transfer to higher level of care.";
  } else if (totalScore >= 5) {
    interpretation = "Medium clinical risk (urgent response)";
    clinicalResponse =
      "Urgent response threshold. Clinician with competencies in assessment of acutely ill patients to attend. Increased frequency of observations and escalation of care.";
  } else if (
    totalScore >= 1 &&
    Object.values(breakdown).some((v) => v === 3)
  ) {
    interpretation = "Low-medium clinical risk (individual parameter trigger)";
    clinicalResponse =
      "Urgent ward-based response. Registered nurse to assess patient. Decide if escalation of care is required.";
  } else if (totalScore >= 1) {
    interpretation = "Low clinical risk";
    clinicalResponse =
      "Inform registered nurse. Continue routine NEWS2 monitoring.";
  } else {
    interpretation = "No clinical risk identified";
    clinicalResponse = "Continue routine NEWS2 monitoring (minimum 12 hourly).";
  }

  return { totalScore, breakdown, interpretation, clinicalResponse };
}
