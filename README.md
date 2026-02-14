# DynamicMetrics (A2UI)

Local-first web application for analyzing CockroachDB tsdump files with AI-powered chart generation.

![DynamicMetrics Screenshot](intelligentmetrics.png)

## Features

- Upload tsdump files (plaintext, gzip, or zip)
- Parse into normalized timeseries data
- Natural language queries to an LLM agent
- Dynamic chart visualization via A2UI
- Fully local - no cloud deployment required

## Quick Start

```bash
# Install dependencies
npm install

# Start development servers (server on :3001, web on :5173)
npm run dev
```

## API Key Setup

Set your OpenAI API key:

```bash
export OPENAI_API_KEY=sk-...
npm run dev
```

Alternatively, paste your API key in the Settings panel in the web UI.

**Security Note:** Your API key is never stored in code or committed to git. When using the UI settings, keys are stored only in your browser's localStorage and sent directly to OpenAI's API.

## Architecture

- **server/**: Node.js + Express + TypeScript API server
- **web/**: Vite + React + TypeScript frontend with A2UI

## Supported Formats

- Plaintext tsdump
- Gzip-compressed (`.gz`)
- Zip archives (`.zip`)
- Binary gob format (most common)

## Usage

1. Upload a tsdump file
2. View dataset summary (metrics count, time range, etc.)
3. Ask natural language questions like:
   - "Show me CPU usage per node"
   - "Graph p99 latency over time"
   - "Zoom into the spike in the middle"
4. View AI-generated charts
5. Click suggested follow-up questions

## Tech Stack

- **Server**: Express, multer, OpenAI SDK, AdmZip
- **Web**: React, Recharts, A2UI, Vite
- **Parsing**: Go helper binary for gob decoding + text fallback
