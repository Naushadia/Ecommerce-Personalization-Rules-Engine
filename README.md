# Ecommerce Personalization Rules Engine

A robust, production-ready full-stack application built with Next.js 16 (App Router), React 19, and the Vercel AI SDK. It connects to Google Gemini to dynamically analyze user event streams and predict shopper intent, rendering personalized nudges in a high-fidelity, debounced UI.

## Features

- **Real-Time Simulation**: Native simulation controls to emulate standard ecommerce events (Page View, Add to Cart, Coupon Applied, Exit Intent).
- **Zero-Flicker Debouncing**: Custom React `useReducer` and debouncing hooks to aggregate events and intelligently delay API requests to prevent backend flooding.
- **AI-Powered Personalization**: Deep integration with the Vercel AI SDK and Google Gemini 1.5 Flash. The engine processes chronological event streams to output deterministic, strongly-typed JSON matching our rigorous Zod schemas.
- **Strict Data Contracts**: Shared Zod schemas (`UserEventSchema`, `ShopperStateSchema`) ensure end-to-end type safety between the client and the LLM.
- **Robust End-to-End Testing**: Comprehensive test suite utilizing Playwright. Features both UI-driven debouncing tests (with mocked API routes) and direct API integration tests validating the live Gemini LLM responses against our structural schemas.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide Icons, Geist Font
- **AI Processing**: Vercel AI SDK, Google Gemini (`@ai-sdk/google`)
- **Validation**: Zod
- **Testing**: Playwright

## Getting Started

### 1. Installation

Install all core dependencies:

```bash
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory and add your Google Gemini API key:

```bash
GOOGLE_GENERATIVE_AI_API_KEY="your_api_key_here"
```

### 3. Running the Development Server

Launch the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the Engine Dashboard.

## Testing

This project includes a rigorous Playwright testing suite.

### Run End-to-End Tests (Mocked API)
Validates UI debouncing logic, skeleton states, and data binding natively.

```bash
npx playwright test tests/engine.spec.ts
```

### Run API Integration Tests (Live LLM)
Validates the structural integrity of the live Google Gemini API output against our Zod schemas.

```bash
npx playwright test tests/api.spec.ts
```