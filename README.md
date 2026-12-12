# GreenGenAI — Environmental Intelligence for Generative AI

**Measure. Understand. Optimize. Sustain.**

GreenGenAI is an enterprise-ready React + TypeScript + Vite frontend platform for monitoring, measuring, analyzing, and optimizing the environmental footprint (energy, CO₂e, water, and 7-stage lifecycle impact) of enterprise Generative AI applications.

## Architecture & Spring Boot Readiness

This repository implements the complete frontend application. The production backend is developed separately in **Java Spring Boot** and connects via the centralized Axios service layer (`src/services/apiClient.ts`).

### Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_DEMO_MODE=true
```

- When `VITE_DEMO_MODE=true`, services execute against the centralized illustrative dataset in `src/mocks/`.
- When `VITE_DEMO_MODE=false`, all services call the configured Spring Boot REST API endpoints with `Authorization: Bearer` tokens.

## Local Development

```bash
npm install
npm run dev
```
