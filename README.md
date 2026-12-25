<picture>
  <source media="(prefers-color-scheme: dark)" srcset="client/brand/talket-logo-for-dark-backgrounds.png">
  <img src="client/brand/talket-logo-for-light-backgrounds.png" alt="Talket" width="220">
</picture>

**An AI voice support desk where only the customer can close a complaint.**

Built for the Sarvam Year-End Hackathon 2026. Track: Open Initiative.

## The problem

You complain about a broken product and get an SMS: "Your complaint has been resolved." But nothing was fixed, so you call again and explain everything from the start.

Many support systems also expect customers to type, press menu buttons or speak English.

## The idea

1. The customer explains the problem by voice, in Hindi, Marathi or English.
2. Talket asks follow-up questions and creates a ticket for the business.
3. When the business marks the ticket resolved, Talket calls the customer back and asks if it is really fixed.
4. If the customer says yes, the ticket closes. If not, it opens again with a higher priority.

## What works today

This project is being built from 25 to 29 December 2026.

- [x] Record a message in the browser
- [x] Turn speech into text, including mixed Hindi and English
- [x] Get a short, natural reply from the support agent
- [x] Hear the reply in the customer's language
- [ ] Remember the whole conversation
- [ ] Create and save tickets
- [ ] Show real tickets on the admin dashboard (it has sample tickets for now)
- [ ] Call the customer back and reopen unsolved tickets

## How Sarvam is used

| Product | Model | Job |
| --- | --- | --- |
| Saaras | `saaras:v4` | Turns the customer's speech into text and detects the language |
| Sarvam 105B | `sarvam-105b-conversations` | Understands the problem and decides what to say next |
| Bulbul | `bulbul:v4-flash` | Speaks the reply in Hindi, Marathi or English |

```
Customer speaks → Saaras → Sarvam 105B → Bulbul → Customer hears the reply
```

The browser never talks to Sarvam directly. Every request goes through the Express server, so the API key stays private.

## Tech stack

- **Client:** React, TypeScript, Vite
- **Server:** Node.js, Express, TypeScript
- **Database (next step):** PostgreSQL with Drizzle

## Run it on your computer

You need [Node.js 22](https://nodejs.org) or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

**1. Get the code**

```bash
git clone https://github.com/omkarwarik02/Talket.git
cd Talket
```

**2. Set up the server**

```bash
cd server
npm install
```

Create a file named `.env` inside `server`:

```
SARVAM_API_KEY=your_key_here
PORT=5000
```

Start it:

```bash
npm run dev
```

**3. Start the client in a second terminal**

```bash
cd client
npm install
npm run dev
```

**4. Try it**

Open the link that Vite shows, usually http://localhost:5173, and go to `/call`. Allow the microphone, record your problem and send it. Keep each message under 30 seconds.

## API

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/health` | Checks that the server is running |
| `POST` | `/api/voice/transcribe` | Audio in, text and language out |
| `POST` | `/api/voice/talk` | Audio in, text, reply and spoken reply (base64 MP3) out |

Both `POST` routes take the recording as a form file named `audio`, up to 10 MB.

## Project structure

```
client/src/
  pages/         landing page, call page, admin dashboard
  hooks/         useRecorder (microphone), useTalk (sends voice, gets the reply)
  api/           requests to the server
server/src/
  routes/        which URL goes where
  controllers/   check the request and send the response
  services/      Sarvam calls and the agent's instructions
  middleware/    audio uploads
```

## Author

Omkar Warik: [GitHub](https://github.com/omkarwarik02) · [X](https://x.com/OmkarWarik2)
