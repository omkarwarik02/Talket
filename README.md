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

1. The customer explains the problem by voice, in any of 10 Indian languages or English.
2. Talket asks follow-up questions and creates a ticket for the business.
3. When the business marks the ticket resolved, Talket calls the customer back in the browser and asks if it is really fixed.
4. If the customer says yes, the ticket closes. If not, it opens again with a higher priority.

## What works today

This project is being built from 25 to 29 December 2026.

- [x] Record a message in the browser
- [x] Turn speech into text, including mixed Hindi and English
- [x] Get a short, natural reply from the support agent
- [x] Hear the reply in the customer's language
- [x] Remember the whole conversation
- [x] Speak 10 Indian languages: Hindi, Marathi, Bengali, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam and Odia
- [x] Start as a guest, with no sign-up, or sign in with Google
- [x] Create and save tickets, with a priority and a team
- [x] Show real tickets on the team dashboard
- [ ] Call the customer back and reopen unsolved tickets

## How Sarvam is used

| Product | Model | Job |
| --- | --- | --- |
| Saaras | `saaras:v4` | Turns the customer's speech into text and detects the language |
| Sarvam 105B | `sarvam-105b-conversations` | Understands the problem and decides what to say next |
| Bulbul | `bulbul:v4-flash` | Speaks the reply in Hindi, Marathi, Bengali, Gujarati, Kannada, Telugu and English |
| Bulbul | `bulbul:v3` | Speaks the reply in Tamil, Malayalam, Odia and Punjabi |

```
Customer speaks → Saaras → Sarvam 105B → Bulbul → Customer hears the reply
```

The browser never talks to Sarvam directly. Every request goes through the Express server, so the API key stays private.

## Tech stack

- **Client:** React, TypeScript, Vite
- **Server:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Drizzle

## Run it on your computer

You need [Node.js 22](https://nodejs.org) or newer, a [Sarvam API key](https://indus.sarvam.ai/key-management) and an empty PostgreSQL database.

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
DATABASE_URL=postgresql://user:password@host:5432/talket
PORT=5000

# Only for "Continue with Google"
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
APP_URL=http://localhost:5173
RESEND_API_KEY=
CONTACT_EMAIL=
CONTACT_FROM=
```

For Google sign-in, create a web OAuth client in Google Cloud with the redirect address `http://localhost:5173/api/session/google/callback`. Everything else works without it.

The contact form sends email through [Resend](https://resend.com). `CONTACT_EMAIL` is the inbox that receives the messages, and `CONTACT_FROM` is the sender. Without a verified domain, set `CONTACT_FROM` to `onboarding@resend.dev` and `CONTACT_EMAIL` to the address of your Resend account. Everything else works without these settings.

Create the tables:

```bash
npx drizzle-kit migrate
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

## Put it online

Express serves the API and the website together, so Talket needs one Node.js web service and one PostgreSQL database.

**1. Create the tables.** Skip this if the online app uses a database that already has them. Otherwise put the online database's address in `DATABASE_URL` in `server/.env` on your computer, then run:

```bash
cd server
npx drizzle-kit migrate
```

**2. Create the app** on DigitalOcean App Platform from this repository. It should find one web service. Check these settings:

| Setting | Value |
| --- | --- |
| Resource type | Web service, not static site |
| Source directory | `/` |
| Build command | Empty. DigitalOcean runs `npm run build` by itself |
| Run command | `npm start` |
| HTTP port | `8080` |
| HTTP route | `/` |
| Containers | 1, because the limits are counted in memory |

**3. Add the environment variables** in the app's settings, and encrypt the secret ones. Don't upload a `.env` file.

| Name | Value | Encrypt |
| --- | --- | --- |
| `SARVAM_API_KEY` | Your Sarvam key | Yes |
| `DATABASE_URL` | The database's address | Yes |
| `GOOGLE_CLIENT_ID` | Only for Google sign-in | No |
| `GOOGLE_CLIENT_SECRET` | Only for Google sign-in | Yes |
| `RESEND_API_KEY` | Only for the contact form | Yes |
| `CONTACT_EMAIL` | The inbox for contact messages | Yes |
| `CONTACT_FROM` | The sender of contact messages | No |
| `CLIENT_IP_HEADER` | `do-connecting-ip` | No |
| `APP_URL` | The website's address, starting with `https://` | No |

DigitalOcean sets `PORT` itself. It shows the website's address after the first deploy, so add `APP_URL` then and deploy again. `APP_URL` keeps the login cookie on secure connections, and it is where Google sends people back to.

**4. Allow the address in Google.** In Google Cloud, add `https://your-address/api/session/google/callback` to the OAuth client's redirect addresses, then publish the app so that anyone can sign in.

**5. Check the visitor limits.** Send a voice message on Wi-Fi, then one from a different network, such as mobile data, within a minute. In the browser's network tab, the `RateLimit` header of each should start with `"10-in-1min"; r=9`. If the second one shows `r=8`, the server is counting both as one visitor.

On another host, use Node.js 24 with `npm run build` and `npm start`. Leave `CLIENT_IP_HEADER` out unless the host's documentation names such a header. Without it, the server expects exactly one proxy in front of it.

To try the same build on your computer, run `npm run build` and `npm start` in the main folder, then open http://localhost:5000. Google sign-in goes to `APP_URL`, so it still opens the development address.

## API

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/health` | Checks that the server is running |
| `POST` | `/api/contact` | Emails a message from the contact form to the team |
| `GET` | `/api/session` | Says whether this browser already has a user |
| `POST` | `/api/session/guest` | Starts a guest, with no sign-up |
| `GET` | `/api/session/google` | Opens Google sign-in |
| `POST` | `/api/session/sign-out` | Signs this browser out |
| `GET` | `/api/tickets` | This visitor's tickets |
| `POST` | `/api/tickets/:id/resolve` | The team says it is fixed, so the ticket waits for the customer |
| `POST` | `/api/voice/talk` | Audio in; call ID, text, ticket, reply and spoken reply (base64 MP3) out |

`/api/voice/talk` takes the recording as a form file named `audio`, up to 10 MB. To continue a conversation, send the `callId` from the last reply as a form field.

### Limits

| What | Limit |
| --- | --- |
| Voice messages from one IP address | 10 per minute and 60 per day |
| New guests from one IP address | 10 per hour |
| Voice messages from everyone | 400 per day |
| Contact form requests from one IP address | 5 per hour |
| Contact messages from everyone | 50 per day |

Over a limit, the server answers `429` with a message the app shows. The counts are kept in memory, so they start again when the server restarts.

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
  middleware/    audio uploads, rate limits
```

## Author

Omkar Warik: [GitHub](https://github.com/omkarwarik02) · [X](https://x.com/OmkarWarik2)
