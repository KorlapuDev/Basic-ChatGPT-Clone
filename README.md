# Clone GPT

A **ChatGPT-style assistant** built with Node.js. You get a browser UI for multi-turn chat and an optional terminal interface. The assistant is powered by **Groq** (Llama 3.3 70B) and can **search the web** via **Tavily** when it needs current or factual information it does not already know.

## What this project does

- **Web app (`frontend/`)**: “Clone GPT” UI (Tailwind-style layout, dark theme). Each browser session gets a **conversation thread** so follow-up messages stay in context until you refresh the page.
- **API (`server.js`)**: Express server on **port 3001** with `POST /chat` that accepts `{ message, threadId }` and returns the assistant reply as JSON.
- **Chat logic (`chatbot.js`)**: Calls Groq with **function calling**. When the model decides it needs live data, it invokes `webSearch`, which queries Tavily and feeds snippets back into the conversation.
- **Caching**: Per-thread message history is stored in memory (**node-cache**, 24-hour TTL) so the API can continue each thread without sending the full transcript from the client.
- **CLI (`app.js`)**: Same assistant behavior in the terminal—type questions, type `bye` to exit.

## Tech stack

| Piece        | Role                                      |
| ------------ | ----------------------------------------- |
| Express      | HTTP API                                  |
| cors         | Browser access to the API                 |
| groq-sdk     | LLM chat completions + tools              |
| @tavily/core | Internet search for the `webSearch` tool |
| node-cache   | Thread conversation storage               |

## Prerequisites

- **Node.js** (v18+ recommended; use **v20.6+** if you want built-in `.env` loading—see below)

## Setup

1. **Clone or copy** this repository and open a terminal in the project root.

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **API keys**

   - **Groq**: Create an API key in the [Groq Console](https://console.groq.com/).
   - **Tavily**: Create an API key in the [Tavily dashboard](https://tavily.com/) (used for web search).

4. **Environment variables**

   Copy the example file and fill in your keys:

   ```bash
   copy .env.example .env
   ```

   On macOS/Linux:

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```
   GROQ_API_KEY=your_groq_key_here
   TAVILY_API_KEY=your_tavily_key_here
   DEBUG=false
   ```

   The app reads `GROQ_API_KEY` and `TAVILY_API_KEY` from the environment. This repo does not bundle `dotenv`; pick one of these:

   - **Node 20.6+**: load `.env` automatically when starting the server:

     ```bash
     node --env-file=.env server.js
     ```

   - **Any shell**: export variables before running Node (PowerShell example):

     ```powershell
     $env:GROQ_API_KEY="your_key"
     $env:TAVILY_API_KEY="your_key"
     node server.js
     ```

## How to use

### Web UI

1. Start the backend from the **project root**:

   ```bash
   node --env-file=.env server.js
   ```

   Or after setting env vars manually:

   ```bash
   node server.js
   ```

   You should see: `Server is running on port: 3001`.

2. Open **`frontend/index.html`** in your browser (double-click or “Open with Live Server” in your editor).

   If you prefer serving the folder (often smoother for local development), use any static server from the `frontend` directory, for example:

   ```bash
   npx --yes serve frontend -p 5500
   ```

   Then visit the URL it prints (e.g. `http://localhost:5500`).

3. Type a message and press **Enter** or use the send control. The UI sends requests to `http://localhost:3001/chat`. Each tab keeps its own **thread** until you reload the page.

### Terminal CLI

From the project root, with the same environment variables set:

```bash
node --env-file=.env app.js
```

Chat with the assistant; enter **`bye`** to quit.

### API

`POST http://localhost:3001/chat`  
Content-Type: `application/json`

```json
{
  "message": "What is the weather in Mumbai?",
  "threadId": "any-stable-string-per-conversation"
}
```

Success response:

```json
{ "message": "Assistant reply text here..." }
```

Missing fields return `400` with `{ "message": "All fields are required!" }`.

---

**Note:** Running costs depend on your Groq and Tavily plans; keep keys secret and never commit `.env` to version control.
