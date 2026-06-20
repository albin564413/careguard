import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function randomTime(baseDate: Date, hourOffset = 0): Date {
  const d = new Date(baseDate);
  d.setHours(8 + hourOffset + Math.floor(Math.random() * 4));
  d.setMinutes(Math.floor(Math.random() * 60));
  return d;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("🌱 Seeding CareGuard AI database...");

  // Clear existing data
  await prisma.riskAlert.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.vitalsRecord.deleteMany();
  await prisma.mobilityLog.deleteMany();
  await prisma.fluidIntake.deleteMany();
  await prisma.medicationRecord.deleteMany();
  await prisma.careNote.deleteMany();
  await prisma.resident.deleteMany();
  await prisma.user.deleteMany();
  await prisma.careHome.deleteMany();

  const passwordHash = await hash("password123", 10);
  const pinHash = await hash("1234", 10);

  // ── Care Homes ──
  const meadowView = await prisma.careHome.create({
    data: {
      name: "Meadow View Care Home",
      address: "12 Meadow Lane, Harrogate",
      postcode: "HG1 4BT",
      type: "residential",
      capacity: 30,
      cqcRating: "Good",
      cqcId: "1-123456789",
    },
  });

  const stMargarets = await prisma.careHome.create({
    data: {
      name: "St. Margaret's Nursing Home",
      address: "45 Church Road, York",
      postcode: "YO10 3DQ",
      type: "nursing",
      capacity: 50,
      cqcRating: "Requires Improvement",
      cqcId: "1-987654321",
    },
  });

  console.log("✅ Care homes created");

  // ── Users ──
  const usersData = [
    { name: "Sarah Thompson", email: "admin@meadowview.care", role: "admin" as const, careHomeId: meadowView.id, pin: "1234" },
    { name: "James Wilson", email: "admin@stmargarets.care", role: "admin" as const, careHomeId: stMargarets.id, pin: "5678" },
    { name: "Helen Morris", email: "manager@meadowview.care", role: "manager" as const, careHomeId: meadowView.id, pin: "2345" },
    { name: "David Clarke", email: "manager@stmargarets.care", role: "manager" as const, careHomeId: stMargarets.id, pin: "6789" },
    { name: "Lisa Patel", email: "nurse1@meadowview.care", role: "nurse" as const, careHomeId: meadowView.id, pin: "3456" },
    { name: "Robert Hughes", email: "nurse2@meadowview.care", role: "nurse" as const, careHomeId: meadowView.id, pin: "3457" },
    { name: "Emma Richardson", email: "nurse1@stmargarets.care", role: "nurse" as const, careHomeId: stMargarets.id, pin: "7890" },
    { name: "Michael O'Brien", email: "nurse2@stmargarets.care", role: "nurse" as const, careHomeId: stMargarets.id, pin: "7891" },
    { name: "Priya Sharma", email: "nurse3@stmargarets.care", role: "nurse" as const, careHomeId: stMargarets.id, pin: "7892" },
    { name: "Karen Taylor", email: "carer1@meadowview.care", role: "carer" as const, careHomeId: meadowView.id, pin: "4567" },
    { name: "Sophie Williams", email: "carer2@meadowview.care", role: "carer" as const, careHomeId: meadowView.id, pin: "4568" },
    { name: "Amy Johnson", email: "carer3@meadowview.care", role: "carer" as const, careHomeId: meadowView.id, pin: "4569" },
    { name: "Fatima Hassan", email: "carer1@stmargarets.care", role: "carer" as const, careHomeId: stMargarets.id, pin: "8901" },
    { name: "Daniel Brown", email: "carer2@stmargarets.care", role: "carer" as const, careHomeId: stMargarets.id, pin: "8902" },
    { name: "Grace Mitchell", email: "carer3@stmargarets.care", role: "carer" as const, careHomeId: stMargarets.id, pin: "8903" },
  ];

  const users = [];
  for (const u of usersData) {
    const user = await prisma.user.create({
      data: { ...u, password: passwordHash, pin: pinHash },
    });
    users.push(user);
  }
  const meadowUsers = users.filter((u) => usersData.find((d) => d.email === u.email)?.careHomeId === meadowView.id);
  const stMargUsers = users.filter((u) => usersData.find((d) => d.email === u.email)?.careHomeId === stMargarets.id);

  console.log("✅ Users created");

  // ── Residents ──
  const conditions = ["Dementia", "Type 2 Diabetes", "COPD", "Heart Failure", "Arthritis", "Parkinson's", "Stroke History", "Hypertension", "Osteoporosis", "Chronic Kidney Disease", "Atrial Fibrillation", "Depression", "Hypothyroidism"];
  const allergies = ["Penicillin", "Codeine", "Aspirin", "Latex", "Dairy", "Ibuprofen"];
  const gpNames = ["Dr. S. Patel", "Dr. J. Green", "Dr. A. Walker", "Dr. M. Brown", "Dr. R. Singh"];
  const gpPractices = ["Harrogate Medical Group", "Starbeck Surgery", "York Medical Practice", "Clifton Health Centre", "Bootham Surgery"];

  const residentsData = [
    // Meadow View (15 residents) - DETERIORATING residents first
    { firstName: "Dorothy", lastName: "Whitfield", age: 87, room: "1", home: meadowView.id, conditions: ["Dementia", "Hypertension"], allergies: ["Penicillin"], risk: "medium" as const },
    { firstName: "Harold", lastName: "Barker", age: 82, room: "2", home: meadowView.id, conditions: ["Parkinson's", "Hypertension", "Arthritis"], allergies: [], risk: "medium" as const },
    { firstName: "Edith", lastName: "Crompton", age: 91, room: "3", home: meadowView.id, conditions: ["Dementia", "Type 2 Diabetes"], allergies: ["Codeine"], risk: "low" as const },
    { firstName: "Arthur", lastName: "Fenwick", age: 79, room: "4", home: meadowView.id, conditions: ["COPD", "Heart Failure"], allergies: [], risk: "medium" as const },
    { firstName: "Margaret", lastName: "Hartley", age: 93, room: "5", home: meadowView.id, conditions: ["Osteoporosis", "Arthritis", "Depression"], allergies: ["Aspirin"], risk: "low" as const },
    { firstName: "George", lastName: "Sutcliffe", age: 85, room: "6", home: meadowView.id, conditions: ["Type 2 Diabetes", "Hypertension", "Depression"], allergies: [], risk: "low" as const },
    { firstName: "Vera", lastName: "Braithwaite", age: 88, room: "7", home: meadowView.id, conditions: ["Arthritis"], allergies: [], risk: "low" as const },
    { firstName: "Norman", lastName: "Pickles", age: 76, room: "8", home: meadowView.id, conditions: ["COPD"], allergies: ["Latex"], risk: "low" as const },
    { firstName: "Elsie", lastName: "Thwaite", age: 94, room: "9", home: meadowView.id, conditions: ["Dementia", "Osteoporosis"], allergies: [], risk: "low" as const },
    { firstName: "Frank", lastName: "Illingworth", age: 81, room: "10", home: meadowView.id, conditions: ["Hypertension", "Atrial Fibrillation"], allergies: ["Aspirin"], risk: "low" as const },
    { firstName: "Betty", lastName: "Mortimer", age: 89, room: "11", home: meadowView.id, conditions: ["Heart Failure", "Chronic Kidney Disease"], allergies: [], risk: "low" as const },
    { firstName: "Stanley", lastName: "Ogden", age: 83, room: "12", home: meadowView.id, conditions: ["Type 2 Diabetes"], allergies: [], risk: "low" as const },
    { firstName: "Doreen", lastName: "Appleyard", age: 77, room: "13", home: meadowView.id, conditions: ["Hypothyroidism"], allergies: ["Dairy"], risk: "low" as const },
    { firstName: "Clifford", lastName: "Wainwright", age: 86, room: "14", home: meadowView.id, conditions: ["Stroke History", "Hypertension"], allergies: [], risk: "low" as const },
    { firstName: "Iris", lastName: "Greenwood", age: 90, room: "15", home: meadowView.id, conditions: ["Arthritis", "Depression"], allergies: [], risk: "low" as const },
    // St Margaret's (25 residents)
    { firstName: "Mabel", lastName: "Townend", age: 95, room: "101", home: stMargarets.id, conditions: ["Dementia", "Heart Failure", "Atrial Fibrillation"], allergies: ["Penicillin"], risk: "low" as const },
    { firstName: "Reginald", lastName: "Bottomley", age: 84, room: "102", home: stMargarets.id, conditions: ["COPD", "Type 2 Diabetes"], allergies: [], risk: "low" as const },
    { firstName: "Florence", lastName: "Metcalfe", age: 92, room: "103", home: stMargarets.id, conditions: ["Osteoporosis", "Chronic Kidney Disease"], allergies: ["Codeine"], risk: "low" as const },
    { firstName: "Albert", lastName: "Hinchcliffe", age: 78, room: "104", home: stMargarets.id, conditions: ["Parkinson's", "Depression"], allergies: [], risk: "medium" as const },
    { firstName: "Gladys", lastName: "Ramsden", age: 89, room: "105", home: stMargarets.id, conditions: ["Dementia", "Hypertension"], allergies: ["Aspirin"], risk: "low" as const },
    { firstName: "Ernest", lastName: "Broadbent", age: 81, room: "106", home: stMargarets.id, conditions: ["Heart Failure"], allergies: [], risk: "low" as const },
    { firstName: "Hilda", lastName: "Crowther", age: 96, room: "107", home: stMargarets.id, conditions: ["Dementia", "Arthritis", "Osteoporosis"], allergies: [], risk: "low" as const },
    { firstName: "Walter", lastName: "Priestley", age: 73, room: "108", home: stMargarets.id, conditions: ["Type 2 Diabetes", "Hypertension"], allergies: [], risk: "low" as const },
    { firstName: "Ethel", lastName: "Haigh", age: 88, room: "109", home: stMargarets.id, conditions: ["COPD"], allergies: ["Ibuprofen"], risk: "low" as const },
    { firstName: "Herbert", lastName: "Lockwood", age: 85, room: "110", home: stMargarets.id, conditions: ["Stroke History", "Atrial Fibrillation"], allergies: [], risk: "low" as const },
    { firstName: "Lily", lastName: "Firth", age: 91, room: "111", home: stMargarets.id, conditions: ["Arthritis", "Hypothyroidism"], allergies: [], risk: "low" as const },
    { firstName: "Cecil", lastName: "Armitage", age: 80, room: "112", home: stMargarets.id, conditions: ["Heart Failure", "COPD"], allergies: ["Penicillin"], risk: "low" as const },
    { firstName: "Phyllis", lastName: "Dyson", age: 87, room: "113", home: stMargarets.id, conditions: ["Dementia"], allergies: [], risk: "low" as const },
    { firstName: "Wilfred", lastName: "Gledhill", age: 83, room: "114", home: stMargarets.id, conditions: ["Type 2 Diabetes", "Chronic Kidney Disease"], allergies: [], risk: "low" as const },
    { firstName: "Nora", lastName: "Beaumont", age: 94, room: "115", home: stMargarets.id, conditions: ["Osteoporosis", "Arthritis"], allergies: ["Latex"], risk: "low" as const },
    { firstName: "Raymond", lastName: "Crossley", age: 76, room: "116", home: stMargarets.id, conditions: ["Hypertension"], allergies: [], risk: "low" as const },
    { firstName: "Winifred", lastName: "Eastwood", age: 90, room: "117", home: stMargarets.id, conditions: ["Dementia", "Depression"], allergies: [], risk: "low" as const },
    { firstName: "Kenneth", lastName: "Holdsworth", age: 82, room: "118", home: stMargarets.id, conditions: ["Parkinson's"], allergies: ["Codeine"], risk: "low" as const },
    { firstName: "Edna", lastName: "Sykes", age: 86, room: "119", home: stMargarets.id, conditions: ["Heart Failure", "Hypertension"], allergies: [], risk: "low" as const },
    { firstName: "Leonard", lastName: "Butterfield", age: 79, room: "120", home: stMargarets.id, conditions: ["COPD", "Type 2 Diabetes"], allergies: [], risk: "low" as const },
    { firstName: "Joan", lastName: "Thackray", age: 93, room: "121", home: stMargarets.id, conditions: ["Dementia", "Osteoporosis"], allergies: ["Aspirin"], risk: "low" as const },
    { firstName: "Thomas", lastName: "Whiteley", age: 75, room: "122", home: stMargarets.id, conditions: ["Stroke History"], allergies: [], risk: "low" as const },
    { firstName: "Muriel", lastName: "Kaye", age: 88, room: "123", home: stMargarets.id, conditions: ["Arthritis", "Chronic Kidney Disease"], allergies: [], risk: "low" as const },
    { firstName: "Percy", lastName: "Jowett", age: 84, room: "124", home: stMargarets.id, conditions: ["Atrial Fibrillation", "Hypertension"], allergies: [], risk: "low" as const },
    { firstName: "Olive", lastName: "Ainsworth", age: 92, room: "125", home: stMargarets.id, conditions: ["Dementia", "Type 2 Diabetes", "Heart Failure"], allergies: ["Penicillin"], risk: "low" as const },
  ];

  const residents = [];
  for (const r of residentsData) {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - r.age);
    dob.setMonth(Math.floor(Math.random() * 12));
    dob.setDate(1 + Math.floor(Math.random() * 28));

    const resident = await prisma.resident.create({
      data: {
        careHomeId: r.home,
        firstName: r.firstName,
        lastName: r.lastName,
        dateOfBirth: dob,
        roomNumber: r.room,
        admissionDate: daysAgo(randInt(60, 730)),
        nhsNumber: `${randInt(100, 999)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
        gpName: pick(gpNames),
        gpPractice: pick(gpPractices),
        knownConditions: r.conditions,
        allergies: r.allergies,
        riskLevel: r.risk,
        status: "active",
      },
    });
    residents.push(resident);
  }

  console.log(`✅ ${residents.length} residents created`);

  // ── Helper maps ──
  const dorothy = residents[0]; // Dehydration deterioration
  const harold = residents[1];  // Fall risk after new medication
  const edith = residents[2];   // UTI pattern
  const arthur = residents[3];  // Chest infection
  const margaret = residents[4]; // Pressure sore risk
  const george = residents[5];  // Medication refusal

  // ── Care Notes (500+) ──
  const stableNotes = [
    "Settled overnight, slept well. No concerns.",
    "Had a good breakfast of porridge and toast. Appeared bright and cheerful.",
    "Mobilising well with zimmer frame. Enjoyed time in the lounge.",
    "Good fluid intake today. Drank well at mealtimes and between meals.",
    "Engaged in activities this afternoon. Seemed to enjoy the music session.",
    "Personal care completed without difficulty. Skin integrity good.",
    "Ate well at lunchtime. Good appetite today.",
    "Settled in the lounge watching television. Interacted well with other residents.",
    "Visited by family this afternoon. Appeared happy and relaxed.",
    "Evening medication given without issues. Settled for the night.",
    "Repositioned at 2-hourly intervals. No skin concerns noted.",
    "Completed physiotherapy exercises. Good effort and motivation.",
    "Had a pleasant day. Participated in the craft session.",
    "Breakfast eaten well. Preferred tea over juice this morning.",
    "Night check - sleeping comfortably. No issues to report.",
    "Good day overall. Socialised well with other residents at lunch.",
    "Bowels opened - normal. Good fluid intake recorded.",
    "Assisted with personal care this morning. In good spirits.",
    "Took all medications as prescribed. No side effects noted.",
    "Weight stable this week. Nutritional intake remains good.",
  ];

  // Dorothy's deterioration (dehydration - declining fluids, increasing confusion)
  const dorothyNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 20; day--) {
    dorothyNotes.push({ day, content: pick(["Mrs Whitfield had a good day. Drank well at breakfast and lunch. Chatted with visitors.", "Dorothy was bright and alert. Good fluid intake - tea and water throughout the day.", "Settled day for Mrs Whitfield. Ate and drank well. Joined in the quiz activity."]) });
  }
  for (let day = 19; day >= 10; day--) {
    dorothyNotes.push({ day, content: pick(["Mrs Whitfield seemed a little tired today. Drank about half her usual amount. Needed some encouragement with fluids.", "Dorothy was quiet this morning. Only managed a few sips of tea at breakfast. Ate about half her porridge.", "Mrs Whitfield appeared slightly confused this afternoon, asking where she was. Fluid intake lower than usual.", "Dorothy a bit unsettled today. Not drinking as much as normal. Offered fluids regularly but only took small amounts."]) });
  }
  for (let day = 9; day >= 0; day--) {
    dorothyNotes.push({ day, content: pick(["Mrs Whitfield very confused this morning. Did not recognise staff. Refused fluids at breakfast - managed only a few sips of water with coaxing.", "Dorothy increasingly confused and agitated. Not drinking. Only managed approximately 200ml all morning. Appears drowsy and lethargic.", "Mrs Whitfield refused fluids again. Very little intake today. Appears confused and is not eating well either. Lips appear dry.", "Dorothy very drowsy and not drinking. Offered water, tea, juice - refuses all. Confused when spoken to. Skin turgor poor.", "Mrs Whitfield lethargic today. Not drinking despite encouragement. Confused about time and place. Urine output appears reduced."]) });
  }

  // Harold's deterioration (fall risk after medication change)
  const haroldNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 20; day--) {
    haroldNotes.push({ day, content: pick(["Mr Barker mobilising well with his walking stick. Good balance today.", "Harold had a good day. Steady on his feet. Walked to the dining room independently.", "Mr Barker in good form. Parkinsonian tremor stable. Moving around the home safely."]) });
  }
  for (let day = 19; day >= 10; day--) {
    haroldNotes.push({ day, content: pick(["Mr Barker started on new medication amlodipine yesterday. Seems a bit more unsteady today.", "Harold said he felt dizzy when getting up from his chair. Needed extra support walking to the bathroom.", "Mr Barker slightly unsteady on his feet this morning. Blood pressure seemed lower. Nearly lost balance in the corridor.", "Harold grabbed the handrail for support twice today. Says he feels lightheaded when standing."]) });
  }
  for (let day = 9; day >= 0; day--) {
    haroldNotes.push({ day, content: pick(["Mr Barker very unsteady today. Required two staff to assist with walking. Near miss - almost fell getting out of bed.", "Harold fell reaching for his zimmer frame from his chair. No injury sustained but appeared shaken. BP 105/62 sitting, dropped on standing.", "Mr Barker refusing to mobilise - says he is scared of falling again. Requires full assistance with transfers. Dizziness continues.", "Harold unsteady again. Needed close supervision at all times. Mentioned feeling dizzy after standing. Concerned about fall risk."]) });
  }

  // Edith's UTI pattern
  const edithNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 15; day--) {
    edithNotes.push({ day, content: pick(["Mrs Crompton settled today. Good appetite. Managing well.", "Edith had a pleasant day. Blood sugars well controlled.", "Mrs Crompton in good spirits. Ate well and socialised."]) });
  }
  for (let day = 14; day >= 0; day--) {
    edithNotes.push({ day, content: pick(["Mrs Crompton asking to go to the toilet more frequently today. Seems a bit fidgety.", "Edith appeared confused this evening - unusual for her. Not drinking as much as normal. Needed the toilet several times.", "Mrs Crompton increasingly confused. Complained of pain when passing urine. Fluid intake poor.", "Edith very confused today. Not drinking well. Needed the toilet frequently but only passing small amounts. Temperature slightly raised at 37.8.", "Mrs Crompton agitated and confused. Not eating or drinking. Urinary frequency continues. Strong-smelling urine noted."]) });
  }

  // Arthur's chest infection
  const arthurNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 12; day--) {
    arthurNotes.push({ day, content: pick(["Mr Fenwick stable today. COPD well managed with inhalers.", "Arthur had a reasonable day. Some breathlessness on exertion as usual.", "Mr Fenwick ate well. Used inhaler as prescribed."]) });
  }
  for (let day = 11; day >= 0; day--) {
    arthurNotes.push({ day, content: pick(["Mr Fenwick developed a new cough today. Productive with yellowish sputum. Using inhaler more frequently.", "Arthur more breathless than usual at rest. Cough persisting. Not eating as well - says he has no appetite.", "Mr Fenwick coughing throughout the night. Temperature 37.9. SpO2 dropped to 92%. More breathless today.", "Arthur struggling with breathlessness. Cough worse. Not eating. Temperature elevated. Appears unwell.", "Mr Fenwick very breathless even at rest. Persistent cough. Temperature 38.2. Poor appetite. Oxygen saturations fluctuating."]) });
  }

  // Margaret's pressure sore risk
  const margaretNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 15; day--) {
    margaretNotes.push({ day, content: pick(["Mrs Hartley mobile with frame today. Getting around well.", "Margaret joined the exercise class. Good effort.", "Mrs Hartley walked to the dining room. Steady on her feet."]) });
  }
  for (let day = 14; day >= 0; day--) {
    margaretNotes.push({ day, content: pick(["Mrs Hartley not wanting to get out of bed today. Says her joints are very painful.", "Margaret spending more time in bed. Small area of skin redness noted on left heel during skin check. Barrier cream applied.", "Mrs Hartley barely mobilising now. Requires full assistance for transfers. Repositioned 2-hourly. Skin redness on sacrum noted.", "Margaret bedbound today. Not eating well - says she has no appetite. Weight appears to have reduced. Pressure areas checked - redness persisting on left heel and sacrum.", "Mrs Hartley refusing to be repositioned. Skin redness worsening on sacrum. Pressure-relieving mattress in place but concerned about skin integrity."]) });
  }

  // George's medication refusal
  const georgeNotes: { day: number; content: string }[] = [];
  for (let day = 30; day >= 15; day--) {
    georgeNotes.push({ day, content: pick(["Mr Sutcliffe had a stable day. All medications taken.", "George seems well. Ate a good lunch.", "Mr Sutcliffe in reasonable spirits today."]) });
  }
  for (let day = 14; day >= 0; day--) {
    georgeNotes.push({ day, content: pick(["Mr Sutcliffe refused his evening medication tonight. Said he doesn't want to take tablets anymore.", "George refused morning metformin again. Took other medications reluctantly. Blood sugars higher than usual.", "Mr Sutcliffe increasingly reluctant to take medications. Refused evening dose again. Says the tablets make him feel unwell.", "George refused both morning and evening medications today. Becoming agitated when staff try to encourage him. Blood sugars poorly controlled.", "Mr Sutcliffe continues to refuse most medications. Only accepted paracetamol. Very low mood today. Not engaging with staff."]) });
  }

  let noteCount = 0;
  // Create all deteriorating notes
  for (const { resident: res, notes } of [
    { resident: dorothy, notes: dorothyNotes },
    { resident: harold, notes: haroldNotes },
    { resident: edith, notes: edithNotes },
    { resident: arthur, notes: arthurNotes },
    { resident: margaret, notes: margaretNotes },
    { resident: george, notes: georgeNotes },
  ]) {
    for (const note of notes) {
      const homeUsers = res.careHomeId === meadowView.id ? meadowUsers : stMargUsers;
      await prisma.careNote.create({
        data: {
          residentId: res.id,
          authorId: pick(homeUsers).id,
          timestamp: randomTime(daysAgo(note.day)),
          noteType: pick(["daily", "observation", "handover"]),
          content: note.content,
        },
      });
      noteCount++;
    }
  }

  // Create stable notes for all other residents
  for (const res of residents) {
    if ([dorothy, harold, edith, arthur, margaret, george].includes(res)) continue;
    const homeUsers = res.careHomeId === meadowView.id ? meadowUsers : stMargUsers;
    const notesPerDay = res.careHomeId === stMargarets.id ? 1 : 2;
    for (let day = 30; day >= 0; day--) {
      for (let n = 0; n < notesPerDay; n++) {
        await prisma.careNote.create({
          data: {
            residentId: res.id,
            authorId: pick(homeUsers).id,
            timestamp: randomTime(daysAgo(day), n * 6),
            noteType: pick(["daily", "observation", "handover"]),
            content: pick(stableNotes),
          },
        });
        noteCount++;
      }
    }
  }
  console.log(`✅ ${noteCount} care notes created`);

  // ── Medications ──
  const medTemplates = [
    { name: "Paracetamol", dosage: "500mg", frequency: "QDS", route: "oral" },
    { name: "Amlodipine", dosage: "5mg", frequency: "OD", route: "oral" },
    { name: "Metformin", dosage: "500mg", frequency: "BD", route: "oral" },
    { name: "Ramipril", dosage: "5mg", frequency: "OD", route: "oral" },
    { name: "Simvastatin", dosage: "40mg", frequency: "ON", route: "oral" },
    { name: "Levothyroxine", dosage: "50mcg", frequency: "OD", route: "oral" },
    { name: "Furosemide", dosage: "40mg", frequency: "OD", route: "oral" },
    { name: "Bisoprolol", dosage: "2.5mg", frequency: "OD", route: "oral" },
    { name: "Donepezil", dosage: "10mg", frequency: "ON", route: "oral" },
    { name: "Omeprazole", dosage: "20mg", frequency: "OD", route: "oral" },
    { name: "Co-codamol", dosage: "30/500mg", frequency: "QDS PRN", route: "oral" },
    { name: "Warfarin", dosage: "3mg", frequency: "OD", route: "oral" },
    { name: "Salbutamol", dosage: "100mcg", frequency: "PRN", route: "inhaled" },
    { name: "Tiotropium", dosage: "18mcg", frequency: "OD", route: "inhaled" },
  ];

  let medCount = 0;
  for (const res of residents) {
    const homeUsers = res.careHomeId === meadowView.id ? meadowUsers : stMargUsers;
    const numMeds = randInt(2, 5);
    const resMeds = [...medTemplates].sort(() => Math.random() - 0.5).slice(0, numMeds);

    for (let day = 14; day >= 0; day--) {
      for (const med of resMeds) {
        const isGeorge = res.id === george.id;
        const isRefuser = isGeorge && day <= 14;
        let status: "given" | "refused" | "omitted" | "delayed" = "given";

        if (isRefuser && (med.name === "Metformin" || med.name === "Simvastatin")) {
          status = day <= 7 ? "refused" : (Math.random() < 0.4 ? "refused" : "given");
        } else if (Math.random() < 0.05) {
          status = pick(["refused", "omitted", "delayed"]);
        }

        await prisma.medicationRecord.create({
          data: {
            residentId: res.id,
            medicationName: med.name,
            dosage: med.dosage,
            frequency: med.frequency,
            route: med.route,
            prescribedDate: daysAgo(180),
            administeredAt: randomTime(daysAgo(day), 0),
            administeredBy: pick(homeUsers).id,
            status,
            notes: status === "refused" ? "Resident declined" : status === "omitted" ? "Not available" : null,
          },
        });
        medCount++;
      }
    }
  }

  // Harold's new amlodipine
  for (let day = 18; day >= 0; day--) {
    const homeUsers = meadowUsers;
    await prisma.medicationRecord.create({
      data: {
        residentId: harold.id,
        medicationName: "Amlodipine",
        dosage: "5mg",
        frequency: "OD",
        route: "oral",
        prescribedDate: daysAgo(18),
        administeredAt: randomTime(daysAgo(day)),
        administeredBy: pick(homeUsers).id,
        status: "given",
        notes: day === 18 ? "New medication started today" : null,
      },
    });
    medCount++;
  }
  console.log(`✅ ${medCount} medication records created`);

  // ── Fluid Intake ──
  let fluidCount = 0;
  const fluidTypes = ["water", "tea", "coffee", "juice", "squash", "soup"];
  for (const res of residents) {
    for (let day = 30; day >= 0; day--) {
      let dailyTarget: number;

      if (res.id === dorothy.id) {
        // Dorothy: declining from ~1500 to ~400
        dailyTarget = day > 20 ? randInt(1300, 1700) : day > 10 ? randInt(800, 1100) : randInt(300, 600);
      } else if (res.id === edith.id && day <= 14) {
        dailyTarget = randInt(600, 1000);
      } else {
        dailyTarget = randInt(1200, 2000);
      }

      let remaining = dailyTarget;
      const entries = randInt(4, 8);
      for (let e = 0; e < entries && remaining > 0; e++) {
        const amount = Math.min(remaining, randInt(50, 350));
        remaining -= amount;
        await prisma.fluidIntake.create({
          data: {
            residentId: res.id,
            timestamp: randomTime(daysAgo(day), e * 2),
            type: pick(fluidTypes),
            amountMl: amount,
            assistanceRequired: Math.random() < 0.3,
          },
        });
        fluidCount++;
      }
    }
  }
  console.log(`✅ ${fluidCount} fluid intake records created`);

  // ── Mobility Logs ──
  let mobCount = 0;
  for (const res of residents) {
    for (let day = 30; day >= 0; day -= 2) {
      let level: "independent" | "assisted" | "wheelchair" | "bedbound";
      let fallRisk: number;

      if (res.id === harold.id) {
        level = day > 18 ? "independent" : day > 8 ? "assisted" : "assisted";
        fallRisk = day > 18 ? 2 : day > 8 ? 3 : 4;
      } else if (res.id === margaret.id) {
        level = day > 14 ? "assisted" : day > 7 ? "wheelchair" : "bedbound";
        fallRisk = day > 14 ? 2 : day > 7 ? 3 : 2;
      } else {
        level = pick(["independent", "assisted", "independent"]);
        fallRisk = randInt(1, 3);
      }

      await prisma.mobilityLog.create({
        data: {
          residentId: res.id,
          timestamp: randomTime(daysAgo(day)),
          mobilityLevel: level,
          fallRisk,
          recentFalls: res.id === harold.id && day <= 7 ? 1 : 0,
          notes: res.id === harold.id && day <= 10 ? "Unsteady since starting amlodipine" : null,
        },
      });
      mobCount++;
    }
  }
  console.log(`✅ ${mobCount} mobility logs created`);

  // ── Vitals Records ──
  let vitalsCount = 0;
  for (const res of residents) {
    for (let day = 30; day >= 0; day -= 3) {
      let temp = 36.4 + Math.random() * 0.8;
      let hr = randInt(60, 90);
      let sys = randInt(115, 145);
      let dia = randInt(65, 85);
      let spo2 = 95 + Math.random() * 4;
      let rr = randInt(14, 20);
      let news = 0;

      if (res.id === arthur.id && day <= 10) {
        temp = 37.2 + Math.random() * 1.2;
        hr = randInt(85, 110);
        spo2 = 89 + Math.random() * 4;
        rr = randInt(20, 28);
        news = day <= 5 ? randInt(5, 8) : randInt(2, 4);
      } else if (res.id === edith.id && day <= 10) {
        temp = 37.5 + Math.random() * 0.8;
        news = randInt(2, 4);
      } else if (res.id === harold.id && day <= 18) {
        sys = randInt(95, 115);
        dia = randInt(55, 70);
        news = randInt(1, 3);
      }

      await prisma.vitalsRecord.create({
        data: {
          residentId: res.id,
          timestamp: randomTime(daysAgo(day)),
          temperature: Math.round(temp * 10) / 10,
          bloodPressureSystolic: sys,
          bloodPressureDiastolic: dia,
          heartRate: hr,
          oxygenSaturation: Math.round(spo2 * 10) / 10,
          respiratoryRate: rr,
          newsScore: news,
          recordedBy: pick(res.careHomeId === meadowView.id ? meadowUsers : stMargUsers).id,
        },
      });
      vitalsCount++;
    }
  }
  console.log(`✅ ${vitalsCount} vitals records created`);

  // ── Incidents ──
  const incidentsData = [
    { resident: harold, day: 7, type: "fall" as const, desc: "Mr Barker fell when reaching for zimmer frame from armchair. Staff attended immediately. No visible injury. BP checked - 105/62.", severity: "medium" as const, action: "Ice pack applied. Observations increased. GP informed.", outcome: "No injury. Continued monitoring.", transfer: false },
    { resident: harold, day: 2, type: "fall" as const, desc: "Harold found on floor beside bed at 06:15. States he tried to get up to use toilet. No head injury. Bruising to right hip.", severity: "high" as const, action: "Full assessment. Hip X-ray arranged. Fall prevention measures reviewed.", outcome: "Awaiting X-ray results. Bed rails reviewed.", transfer: false },
    { resident: edith, day: 3, type: "behaviour_change" as const, desc: "Mrs Crompton extremely confused and agitated. Uncharacteristic for her. Trying to leave the building. Temperature 37.8.", severity: "high" as const, action: "GP called. Urine sample sent for analysis. Extra fluids encouraged.", outcome: "GP prescribed trimethoprim for suspected UTI pending results.", transfer: false },
    { resident: arthur, day: 2, type: "other" as const, desc: "Mr Fenwick significant deterioration. SpO2 dropped to 88% on room air. Temperature 38.3. Very breathless at rest.", severity: "critical" as const, action: "999 called. Oxygen administered. Emergency care plan reviewed.", outcome: "Transferred to Harrogate District Hospital for chest infection treatment.", transfer: true },
    { resident: margaret, day: 5, type: "skin_integrity" as const, desc: "Category 2 pressure ulcer identified on Mrs Hartley's sacrum during morning care.", severity: "high" as const, action: "Wound assessment completed. Tissue viability nurse referral made. Repositioning schedule increased.", outcome: "Dressing applied. Review in 48 hours.", transfer: false },
    { resident: residents[10], day: 15, type: "fall" as const, desc: "Mrs Mortimer tripped on rug in lounge area. Superficial graze to left knee.", severity: "low" as const, action: "First aid applied. Rug removed. Incident documented.", outcome: "Minor graze. Healed within 3 days.", transfer: false },
    { resident: residents[18], day: 20, type: "medication_error" as const, desc: "Ethel Haigh given incorrect dose of medication. 20mg omeprazole given twice instead of once.", severity: "medium" as const, action: "GP informed. Duty of candour completed. Medication process reviewed.", outcome: "No adverse effects. Additional training provided to staff member.", transfer: false },
    { resident: residents[16], day: 25, type: "behaviour_change" as const, desc: "Mabel Townend became very distressed during personal care. Required two staff.", severity: "low" as const, action: "Care plan approach adjusted. Documented in behaviour chart.", outcome: "Settled after 30 minutes. Care approach modified going forward.", transfer: false },
    { resident: residents[22], day: 12, type: "fall" as const, desc: "Herbert Lockwood fell in bathroom. Hit head on edge of sink. Small laceration to forehead.", severity: "high" as const, action: "First aid applied. Neuro obs commenced. 999 called due to head injury.", outcome: "Transferred to York Hospital for assessment. Returned same day - CT clear.", transfer: true },
  ];

  for (const inc of incidentsData) {
    const homeUsers = inc.resident.careHomeId === meadowView.id ? meadowUsers : stMargUsers;
    await prisma.incident.create({
      data: {
        residentId: inc.resident.id,
        reportedBy: pick(homeUsers).id,
        timestamp: randomTime(daysAgo(inc.day)),
        type: inc.type,
        description: inc.desc,
        severity: inc.severity,
        actionTaken: inc.action,
        outcome: inc.outcome,
        hospitalTransfer: inc.transfer,
      },
    });
  }
  console.log(`✅ ${incidentsData.length} incidents created`);

  // ── Risk Alerts ──
  const alertsData = [
    { resident: dorothy, type: "dehydration" as const, severity: "high" as const, day: 3, evidence: [{ source: "fluid_intake", detail: "Average daily intake dropped to ~450ml over last 3 days (target: 1500ml)", timestamp: daysAgo(3).toISOString() }, { source: "care_note", detail: "Multiple notes mention confusion and refusal of fluids", timestamp: daysAgo(2).toISOString() }], recommendation: "Urgent review needed. Consider GP referral for IV fluids if oral intake does not improve within 24 hours. Offer fluids every 30 minutes. Try different types (ice lollies, jelly, fruit juice).", status: "active" as const },
    { resident: dorothy, type: "deterioration" as const, severity: "high" as const, day: 1, evidence: [{ source: "care_note", detail: "Increasing confusion, drowsiness, and lethargy noted", timestamp: daysAgo(1).toISOString() }], recommendation: "Possible delirium secondary to dehydration. GP review urgently needed. Monitor consciousness level.", status: "active" as const },
    { resident: harold, type: "fall" as const, severity: "high" as const, day: 5, evidence: [{ source: "mobility", detail: "Fall risk increased from 2 to 4 since starting amlodipine", timestamp: daysAgo(5).toISOString() }, { source: "incident", detail: "Two falls in 5 days", timestamp: daysAgo(2).toISOString() }], recommendation: "GP medication review needed urgently - amlodipine may be causing postural hypotension. Lying/standing BP required. Consider falls prevention referral.", status: "acknowledged" as const },
    { resident: edith, type: "uti" as const, severity: "high" as const, day: 4, evidence: [{ source: "care_note", detail: "New confusion + urinary frequency + reduced fluid intake", timestamp: daysAgo(4).toISOString() }, { source: "vitals", detail: "Temperature 37.8°C", timestamp: daysAgo(3).toISOString() }], recommendation: "Pattern strongly suggests UTI. Ensure urine sample has been sent. Increase fluid intake. Monitor temperature and confusion level.", status: "acknowledged" as const },
    { resident: arthur, type: "infection" as const, severity: "critical" as const, day: 5, evidence: [{ source: "vitals", detail: "NEWS2 score 6 - temperature 38.2, SpO2 91%, RR 24", timestamp: daysAgo(3).toISOString() }, { source: "care_note", detail: "Productive cough, increasing breathlessness, poor appetite", timestamp: daysAgo(4).toISOString() }], recommendation: "URGENT: Suspected lower respiratory tract infection with NEWS2 score indicating high clinical risk. Immediate GP/paramedic assessment required. Consider hospital admission.", status: "escalated" as const },
    { resident: margaret, type: "pressure_sore" as const, severity: "high" as const, day: 6, evidence: [{ source: "care_note", detail: "Progressive reduction in mobility - now bedbound", timestamp: daysAgo(8).toISOString() }, { source: "incident", detail: "Category 2 pressure ulcer identified on sacrum", timestamp: daysAgo(5).toISOString() }], recommendation: "Tissue viability review needed. Ensure 2-hourly repositioning is being maintained. Nutritional assessment required - poor appetite noted. Consider pressure-relieving equipment upgrade.", status: "active" as const },
    { resident: george, type: "medication" as const, severity: "medium" as const, day: 7, evidence: [{ source: "medication", detail: "12 medication refusals in last 7 days, including essential diabetes medication", timestamp: daysAgo(1).toISOString() }, { source: "care_note", detail: "Increasingly refusing medications, low mood noted", timestamp: daysAgo(2).toISOString() }], recommendation: "Pattern of medication non-compliance detected. GP medication review needed. Assess for depression. Consider alternative formulations or medication timing. Mental capacity assessment may be required.", status: "active" as const },
    // Some resolved historical alerts
    { resident: residents[10], type: "fall" as const, severity: "low" as const, day: 20, evidence: [{ source: "incident", detail: "Tripped on rug in lounge", timestamp: daysAgo(20).toISOString() }], recommendation: "Environmental hazard identified and removed. Low ongoing risk.", status: "resolved" as const },
    { resident: residents[18], type: "medication" as const, severity: "medium" as const, day: 22, evidence: [{ source: "medication", detail: "Medication error - double dose of omeprazole", timestamp: daysAgo(22).toISOString() }], recommendation: "Medication administration process review completed.", status: "resolved" as const },
  ];

  for (const alert of alertsData) {
    const acknowledger = alert.status !== "active" ? pick(alert.resident.careHomeId === meadowView.id ? meadowUsers : stMargUsers).id : null;
    await prisma.riskAlert.create({
      data: {
        residentId: alert.resident.id,
        detectedAt: randomTime(daysAgo(alert.day)),
        riskType: alert.type,
        severity: alert.severity,
        evidence: alert.evidence,
        recommendation: alert.recommendation,
        status: alert.status,
        acknowledgedBy: acknowledger,
        resolvedAt: alert.status === "resolved" ? daysAgo(alert.day - 2) : null,
      },
    });
  }
  console.log(`✅ ${alertsData.length} risk alerts created`);

  // Update risk levels for residents with active alerts
  await prisma.resident.update({ where: { id: dorothy.id }, data: { riskLevel: "high" } });
  await prisma.resident.update({ where: { id: harold.id }, data: { riskLevel: "high" } });
  await prisma.resident.update({ where: { id: edith.id }, data: { riskLevel: "high" } });
  await prisma.resident.update({ where: { id: arthur.id }, data: { riskLevel: "critical" } });
  await prisma.resident.update({ where: { id: margaret.id }, data: { riskLevel: "high" } });
  await prisma.resident.update({ where: { id: george.id }, data: { riskLevel: "medium" } });
  await prisma.resident.update({ where: { id: residents[3 + 15].id }, data: { riskLevel: "medium" } }); // Albert at St Margaret's

  console.log("✅ Resident risk levels updated");
  console.log("\n🎉 Seeding complete!");
  console.log(`   ${residents.length} residents | ${noteCount} care notes | ${medCount} medications`);
  console.log(`   ${fluidCount} fluid records | ${mobCount} mobility logs | ${vitalsCount} vitals`);
  console.log(`   ${incidentsData.length} incidents | ${alertsData.length} risk alerts`);
  console.log("\n📋 Demo login: admin@meadowview.care / password123");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
