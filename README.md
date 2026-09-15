# 🏙️ Orion-Connect &mdash; Autonomous Multimodal Civic Intelligence Platform

> **Next-generation civic problem reporting, automated AI defect classification, and municipal dispatch engine engineered for Vadodara City. Powered by the VANTAGE Multi-Agent Swarm, Leaflet Geospatial Mapping, React 19, and Firebase Firestore.**

<div align="center">

[![React 19](https://img.shields.io/badge/React-19.0.1-61dafb?logo=react&style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript&style=flat-square)](https://www.typescriptlang.org/)
[![Gemini 1.5 Flash](https://img.shields.io/badge/Gemini_1.5_Flash-Multimodal_Vision-8E75B2?logo=google&style=flat-square)](https://ai.google.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-ffca28?logo=firebase&style=flat-square)](https://firebase.google.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-Geospatial_GIS-199900?logo=leaflet&style=flat-square)](https://leafletjs.com/)
[![Express](https://img.shields.io/badge/Express-TSX_Engine-000000?logo=express&style=flat-square)](https://expressjs.com/)
[![Recharts](https://img.shields.io/badge/Recharts-Civic_Telemetry-22b5bf?style=flat-square)](https://recharts.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

</div>

---

## 📖 Overview

**Orion-Connect** bridges the gap between citizens and municipal governance in Vadodara City. Traditional grievance portals suffer from vague issue descriptions, incorrect department routing, and lack of transparency. 

Orion-Connect introduces the **VANTAGE Autonomous Swarm**: an ensemble of specialized Gemini multimodal vision and reasoning agents that autonomously inspect photos of civic damage (potholes, open drains, electrical hazards, uncollected waste), calculate severity and population density risk, route tickets to the correct municipal authority, and track resolution lifecycles in real time on an interactive geospatial map.

---

## 🤖 The VANTAGE Multi-Agent Architecture

```mermaid
graph TD
    Citizen([Citizen / Community User]) -->|Uploads Defect Photo & GPS| Ingest[Express Gateway]
    
    subgraph VANTAGE Multi-Agent Swarm
        Ingest --> VisionAgent[📸 VANTAGE Vision Agent<br>Gemini 1.5 Flash Vision]
        VisionAgent -->|Extracts Category, Hazard Level & Visual Evidence| ArchitectAgent[🧠 VANTAGE Architect Agent<br>Urgency & Risk Evaluation]
        ArchitectAgent -->|Assigns Priority CRITICAL/HIGH & Impact Score| RoutingAgent[🗂️ VANTAGE Routing Agent<br>Department Classification]
    end
    
    RoutingAgent --> CloudDB[(Firebase Firestore<br>Live Ticket State Machine)]
    CloudDB --> LiveMap[🗺️ Leaflet Geospatial GIS Map]
    CloudDB --> SLAChart[📊 Municipal Resolution Telemetry]
    
    LiveMap --> Citizen
    SLAChart --> WardAdmin([Municipal Officer / Ward Engineer])
```

### 1. 📸 VANTAGE Vision Agent
- Ingests citizen-uploaded defect photographs.
- Detects physical attributes (surface depth, pavement erosion, pipeline rupture, exposed wiring).
- Classifies into core municipal domains: `POTHOLE`, `WATER_LEAK`, `WASTE`, `LIGHTING`, `HAZARD`, `INFRASTRUCTURE`.

### 2. 🧠 VANTAGE Architect / Prioritization Agent
- Analyzes population density risk, school/hospital zone proximity, and pedestrian hazard indices.
- Outputs structured impact scores (`0 - 100`), priority tiers (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), and recommended municipal actions (`Immediate repair`, `Schedule maintenance`, `Community warning`).

### 3. 🗂️ VANTAGE Routing & Triage Agent
- Dispatches incidents directly to Vadodara Municipal Corporation (VMC) departments: Road & Infrastructure, Sanitation & Waste Management, Electrical Works, Water Supply & Drainage.

---

## ✨ Key Features & Capabilities

- 🗺️ **Geospatial Defect Mapping**: Dynamic coordinate plotting with Leaflet across Vadodara wards with clustering and status color markers (Red = Critical, Yellow = In Progress, Green = Resolved).
- 🔄 **Real-Time Cloud State Machine**: Backed by Firebase Firestore (`REPORTED` &rarr; `TRIAGED` &rarr; `DISPATCHED` &rarr; `RESOLVED`).
- 📊 **SLA Velocity & Ward Analytics**: Interactive charts built with Recharts visualizing resolution turnaround time, category distribution, and municipal response velocity.
- 📱 **Mobile-First Responsive Interface**: Built with React 19, TypeScript, Motion physics, and Tailwind CSS for rapid in-field reporting.

---

## 📁 Repository Structure

```text
Orion-Connect/
├── public/                 # Static assets, city markers, and icons
├── src/
│   ├── components/         # Map interfaces, issue cards, upload modals, SLA meters
│   ├── lib/                # Firebase configuration and state subscribers
│   ├── types/              # Strict TypeScript interfaces for civic tickets and agent responses
│   ├── App.tsx             # Primary dashboard interface
│   ├── index.css           # Tailwind design tokens and civic layout styling
│   └── main.tsx            # Client entrypoint
├── server.ts               # Express TSX server hosting the VANTAGE Agent Swarm & Gemini routes
├── firestore.rules         # Security rules for Firestore cloud storage
├── .env.example            # Sanitized environment variable specifications
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite build configuration
```

---

## 🚀 Quickstart & Local Setup

### 1. Prerequisites
- **Node.js**: v18+
- **Google GenAI API Key** (for Gemini vision agent)
- **Firebase Project** (or use local mock mode)

### 2. Clone & Install
```bash
git clone https://github.com/Chinmay-sonar/Orion-Connect.git
cd Orion-Connect
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Provide your Gemini API Key in `.env`:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
PORT=3000
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to launch the full-stack agent dashboard.

### 5. Production Build
```bash
npm run build
npm run start
```

---

## 🔒 Security & Data Integrity

- **Environment Protection**: `.env` and secrets are blocked by strict `.gitignore` rules.
- **Client Sanitization**: All uploaded media is validated and processed in-memory before vision analysis. Zero personal user data is stored in unverified payloads.

---

## 👨‍💻 Author

**Chinmay Sonar**  
- GitHub: [@Chinmay-sonar](https://github.com/Chinmay-sonar)  
- LinkedIn: [in/chinmaysonar](https://www.linkedin.com/in/chinmaysonar/)  
- Email: [chinmaysonarofficial@gmail.com](mailto:chinmaysonarofficial@gmail.com)
