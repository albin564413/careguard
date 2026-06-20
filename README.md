# CareGuard AI

**Early Health Risk Detection Platform for UK Care Homes**

CareGuard AI analyses daily care notes, medication records, fluid intake logs, mobility data, and incident reports from care home residents. It uses NLP and pattern detection to identify early signs of health deterioration **before** they become emergencies requiring hospital admission.

> 41% of emergency hospital admissions from UK care homes are potentially avoidable. CareGuard AI targets the most common preventable conditions: UTIs, dehydration, chest infections, pressure sores, falls, medication errors, and aspiration pneumonia.

---

## Features

### AI Risk Engine
- Scheduled risk assessment (every 4 hours) using Claude AI
- Analyses care notes, medications, fluid intake, mobility, vitals, and incidents
- Identifies dehydration, infection, fall risk, pressure sore risk, UTI patterns, medication concerns
- Creates structured risk alerts with evidence and actionable recommendations
- NEWS2 scoring integration for vitals data

### Care Note NLP Analysis
- Real-time sentiment analysis on new care notes
- Keyword flagging for clinical risk indicators
- Immediate risk assessment trigger for critical keywords
- Voice-to-text input via Web Speech API

### Dashboard
- Risk overview with resident counts by severity level
- Active alerts feed with acknowledge/escalate/resolve actions
- Resident risk heatmap (colour-coded grid)
- 30-day alert trend chart
- Individual resident risk profiles with charts

### Compliance Monitoring
- CQC inspection readiness score (0-100)
- Category breakdown: care notes, medication, incidents, fluid monitoring, mobility
- Specific gap identification with remediation suggestions

### Analytics
- Avoidable admission rate estimation
- Cost savings tracking (average emergency admission cost ~£3,500 per prevented hospital transfer)
- Risk type distribution charts
- Staff response time metrics
- Incident analysis by shift period
- Multi-home comparison

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Next.js 14+, TypeScript, Tailwind CSS |
| Components | shadcn/ui, Radix UI, Recharts       |
| Backend    | Next.js API Routes                  |
| Database   | PostgreSQL, Prisma ORM              |
| AI/NLP     | Anthropic Claude API (claude-sonnet-4-20250514) |
| Auth       | NextAuth.js (credentials provider)  |
| Deployment | Docker, Docker Compose              |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or Docker)
- Anthropic API key

### 1. Clone and Install

```bash
git clone <repository-url>
cd careguard
npm install
```

### 2. Environment Variables

Copy `.env` and update with your values:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/careguard?schema=public"
ANTHROPIC_API_KEY="your-anthropic-api-key"
NEXTAUTH_SECRET="generate-a-secure-random-string"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed with demo data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Demo Login

| Email                    | Password    | Role    |
|--------------------------|-------------|---------|
| admin@meadowview.care    | password123 | Admin   |
| manager@meadowview.care  | password123 | Manager |
| nurse1@meadowview.care   | password123 | Nurse   |
| carer1@meadowview.care   | password123 | Carer   |

---

## Docker Deployment

```bash
# Start with Docker Compose
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma db push

# Seed data
docker-compose exec app npm run db:seed
```

The application will be available at `http://localhost:3000`.

---

## Project Structure

```
src/
├── app/
│   ├── (app)/              # Authenticated app pages
│   │   ├── dashboard/      # Main dashboard
│   │   ├── residents/      # Resident list and profiles
│   │   ├── care-notes/     # Care note entry
│   │   ├── compliance/     # CQC compliance tracker
│   │   └── analytics/      # Analytics and reporting
│   ├── (auth)/
│   │   └── login/          # Login page
│   └── api/
│       ├── auth/           # NextAuth routes
│       ├── residents/      # Resident CRUD + risk profiles
│       ├── care-notes/     # Care note CRUD + NLP analysis
│       ├── risk-alerts/    # Alert management
│       ├── risk-engine/    # Manual risk scan trigger
│       ├── dashboard/      # Dashboard summary data
│       ├── compliance/     # Compliance scoring
│       └── analytics/      # Reporting data
├── components/
│   ├── ui/                 # shadcn/ui components
│   └── dashboard/          # Dashboard-specific components
├── services/
│   ├── claudeAnalysis.ts   # Claude API integration
│   └── riskEngine.ts       # Risk engine service
├── lib/
│   ├── prisma.ts           # Prisma client singleton
│   ├── auth.ts             # NextAuth configuration
│   ├── mobileAuth.ts       # JWT auth for mobile app
│   ├── news2.ts            # NEWS2 scoring calculator
│   ├── pushNotifications.ts # Expo push notification service
│   ├── utils.ts            # Utility functions
│   └── session-provider.tsx
└── types/
    └── next-auth.d.ts      # NextAuth type extensions
```

---

## API Routes

| Endpoint                           | Method | Description                     |
|------------------------------------|--------|---------------------------------|
| `/api/auth/*`                      | *      | NextAuth routes                 |
| `/api/residents`                   | GET    | List residents (search, filter) |
| `/api/residents`                   | POST   | Create resident                 |
| `/api/residents/[id]`              | GET    | Get resident details            |
| `/api/residents/[id]`              | PATCH  | Update resident                 |
| `/api/residents/[id]/risk-profile` | GET    | Full risk profile data          |
| `/api/care-notes`                  | GET    | List care notes                 |
| `/api/care-notes`                  | POST   | Create note + NLP analysis      |
| `/api/risk-alerts`                 | GET    | List alerts                     |
| `/api/risk-alerts`                 | PATCH  | Acknowledge/resolve/escalate    |
| `/api/risk-engine/run`             | POST   | Trigger manual risk scan        |
| `/api/risk-engine/status`          | GET    | Last scan results               |
| `/api/dashboard/summary`           | GET    | Aggregated dashboard data       |
| `/api/compliance/score`            | GET    | Compliance metrics              |
| `/api/analytics`                   | GET    | Analytics and reporting data    |

### Mobile API (JWT Auth)

These endpoints use Bearer token authentication for the React Native companion app.
All mobile endpoints require the `Authorization: Bearer <token>` header.

| Endpoint                           | Method | Description                                |
|------------------------------------|--------|--------------------------------------------|
| `/api/auth/mobile/login`           | POST   | Login with email + PIN, returns JWT token  |
| `/api/care-notes/quick-analyse`    | POST   | Real-time AI note analysis (no save)       |
| `/api/vitals`                      | POST   | Submit vitals + auto-calculate NEWS2       |
| `/api/residents/my-shift`          | GET    | Residents in user's care home for shift    |
| `/api/alerts/active`               | GET    | Active alerts for user's care home         |
| `/api/users/register-push-token`   | POST   | Register Expo push notification token      |

#### Mobile Login

```bash
curl -X POST http://localhost:3000/api/auth/mobile/login \
  -H "Content-Type: application/json" \
  -d '{"email": "carer1@meadowview.care", "pin": "1234"}'
```

Returns `{ token, user: { id, name, email, role, careHomeId, careHomeName } }`.

#### Quick Analyse (AI feedback as-you-type)

```bash
curl -X POST http://localhost:3000/api/care-notes/quick-analyse \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"residentId": "<id>", "noteText": "Resident seems confused today..."}'
```

#### Submit Vitals (Nurses only)

```bash
curl -X POST http://localhost:3000/api/vitals \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"residentId": "<id>", "temperature": 37.2, "heartRate": 85, ...}'
```

### Environment Variables

| Variable            | Required | Description                             |
|---------------------|----------|-----------------------------------------|
| `DATABASE_URL`      | Yes      | PostgreSQL connection string            |
| `ANTHROPIC_API_KEY` | Yes      | Anthropic Claude API key                |
| `NEXTAUTH_SECRET`   | Yes      | Random secret for NextAuth JWT signing  |
| `NEXTAUTH_URL`      | Yes      | App URL for auth callbacks              |
| `JWT_SECRET`        | Yes      | Secret for mobile JWT signing           |
| `EXPO_ACCESS_TOKEN` | No       | Expo push notification access token     |

---

## Seed Data

The seed file creates realistic demo data including:

- **2 care homes** (Meadow View residential, St. Margaret's nursing)
- **40 residents** with realistic UK names, ages 72-96, and medical conditions
- **500+ care notes** over 30 days with **6 deterioration patterns**:
  - Dorothy Whitfield: Declining fluid intake + increasing confusion (dehydration)
  - Harold Barker: Mobility decline after new medication (fall risk)
  - Edith Crompton: Confusion + urinary frequency + reduced fluids (UTI)
  - Arthur Fenwick: New cough + breathlessness + temperature (chest infection)
  - Margaret Hartley: Progressive immobility + skin changes (pressure sore)
  - George Sutcliffe: Increasing medication refusal (non-compliance)
- **Medication records** with realistic UK drug names
- **Fluid intake** records with declining patterns
- **Mobility logs** showing gradual changes
- **Vitals** with NEWS2 scores
- **9 incidents** including 2 hospital transfers
- **9 risk alerts** across all severity levels

---

## Role-Based Access

| Role    | Permissions                                           |
|---------|-------------------------------------------------------|
| Admin   | Full access, create residents, run risk scans         |
| Manager | Full access, create residents, run risk scans         |
| Nurse   | View all, create notes, acknowledge alerts, run scans |
| Carer   | View assigned home, create care notes                 |

---

## GDPR Compliance

- Data retention dates tracked per resident
- Session-based authentication with 12-hour expiry
- Role-based access control limits data visibility
- All patient data stored in encrypted PostgreSQL
- No patient data sent to external services except Claude API for analysis

---

## UK Healthcare Context

- All dates in DD/MM/YYYY format, times in 24h
- Medication names use UK generic names (paracetamol, not acetaminophen)
- Currency in GBP
- NEWS2 scoring for clinical risk assessment
- CQC compliance framework integration
- NHS terminology throughout

---

## Licence

Proprietary. All rights reserved.
