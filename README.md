# Serverless Telegram Weather Bot

A serverless Microservice bot that accepts location data from Telegram via webhooks, fetches current weather details, and replies with a beautifully formatted message.

---

## Overview

**Serverless Telegram Weather Bot** is a lightweight, event-driven microservice bot. It is designed to take location webhooks sent from Telegram chat users, process them to retrieve localized weather reports, and return an emoji-rich summary of the weather.

---

## Architecture

This project implements a decoupled, event-driven architecture to keep local orchestrations separated from the backend weather logic:

```mermaid
graph TD
    Telegram[Telegram Client] -->|Sends Location| TelegramAPI[Telegram API Webhook]
    TelegramAPI -->|Webhook Payload| Localtunnel[localtunnel / Public URL]
    Localtunnel -->|Tunnel| n8n[n8n Orchestrator / Docker]
    n8n -->|Extract Coordinates & Forward| Vercel[Vercel Serverless Function / Node.js]
    Vercel -->|Fetch Weather| OpenMeteo[Open-Meteo API]
    OpenMeteo -->|Weather JSON| Vercel
    Vercel -->|Formatted Text JSON| n8n
    n8n -->|Send Message| TelegramAPI
```

1. **Telegram API / Webhook**: Captures user location interactions and triggers the endpoint.
2. **n8n Orchestrator (Docker)**: Acts as the local orchestrator and router. It listens to the webhook through a secure public URL mapped using `localtunnel` and manages workflow transitions.
3. **Vercel Serverless Function (Node.js)**: Acts as the core business logic layer. It parses the incoming payload, validates coordinates, queries the external Open-Meteo API, and formats the Russian response with emojis.
4. **Open-Meteo API**: Free weather forecast API that provides current meteorological details based on GPS coordinates.

---

## Tech Stack

* **Node.js** (v18+) - Runtime for Serverless Functions
* **Vercel** - Serverless Deployment platform
* **n8n** - Workflow automation orchestrator running in a local **Docker** container
* **localtunnel** - Exposing the local n8n instance to the internet for Telegram Webhooks
* **Telegram Bot API** - Chat interface and user interaction platform

---

## Project Structure

The project has a clean and simple structure:

```text
├── api/
│   └── weather.js           # Vercel Serverless function (POST /api/weather)
├── n8n-workflow.json        # JSON representation of the n8n orchestration workflow
├── .gitignore               # Ignored directories and credential files
└── README.md                # Project documentation (this file)
```

* **[api/weather.js](file:///c:/Users/PC/Documents/AutomationProject/api/weather.js)**: Contains the Node.js serverless handler that acts as the weather parser.
* **[n8n-workflow.json](file:///c:/Users/PC/Documents/AutomationProject/n8n-workflow.json)**: The configuration file containing the visual workflow setup for n8n.

---

## Getting Started

### Local Setup & Testing
1. Clone the repository and install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Start Vercel dev server locally:
   ```bash
   vercel dev
   ```
3. Run a test request:
   ```bash
   curl -X POST http://localhost:3000/api/weather \
     -H "Content-Type: application/json" \
     -d '{"latitude": 55.7558, "longitude": 37.6173}'
   ```
