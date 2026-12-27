# CloudWise

## Project overview
Cloud service model and cost advisor for Fundamental Cloud Computing (25VA302). All prices are fictional (ABES Cloud rate card).

## System parameters
Target utilisation 70%, minimum 1 instance, scale-up delay 1 hour, 30 days (720 hours). See `lib/config.ts`. Traffic is in requests per second.

## Technical architecture
```mermaid
flowchart LR
  Browser --> Vercel[Next.js pages and API on Vercel]
  Vercel --> Engine[Rule, cost and scaling engine]
  Vercel --> Neon[(Neon PostgreSQL)]
```

## Proof of zero cost
Vercel Hobby plan and Neon Free plan; no paid add-ons. Add screenshots of both billing pages here.

## Scaling to 800 users
College ERP, 500 users, compared with 800 users and traffic x1.6 (assumed to grow with users):

| Option | 500 users | 800 users |
|---|---|---|
| On-demand IaaS | ₹6840 | ₹9360 |
| Reserved IaaS | ₹9840 | ₹15024 |
| PaaS | ₹7680 | ₹9300 |
| SaaS | ₹76200 | ₹121200 |
| On-premise | ₹20533 | ₹20533 |

The app keeps no server state; data lives in Neon. It has not been load tested.

## Setup and API documentation
`npm install`, set `DATABASE_URL` in `.env`, `npm run migrate`, `npm run dev`, `npm test`.

| Method and path | Purpose |
|---|---|
| POST /api/estimate | Recommendation, costs, scaling |
| GET, POST /api/scenarios | List, create |
| GET, PUT, DELETE /api/scenarios/:id | Read, update, delete |
| GET /api/compare?a=id&b=id | Two scenarios |
| GET /health | Roll number, problem, commit |

JSON body: name, users, traffic (24 numbers), storageGb, transferGb, osControl, onCampus, sharedWithPeers (optional).

## Important links
- Live app: https://claudwise-project.vercel.app
- GitHub: https://github.com/jpsahuofficial78700-creator/Claudwise-Project

## Declaration of AI tools used
Claude (Anthropic) wrote the code, tests and this README. ADD any other tools you used.
