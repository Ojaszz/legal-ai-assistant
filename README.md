# Legal AI Assistant

> A privacy-conscious, multilingual mobile companion for understanding legal documents and questions in plain language.

Legal AI Assistant is an Expo-powered React Native app that combines conversational legal guidance with document intake. Capture a document, choose an image, or upload a PDF; the app prepares a structured, plain-language summary with key points, risks, important clauses, and extracted text that can be continued in chat.

> **Important:** The app provides general educational information, not legal advice. Users should consult a qualified lawyer for decisions involving their rights, obligations, or specific legal matter.

## Highlights

- **Ask in plain language** — contextual legal Q&A designed for concise mobile conversations.
- **Understand documents faster** — capture documents with the camera, select an image, or upload a PDF for AI-assisted analysis.
- **Structured summaries** — review key points, potential risks, important clauses, and extracted text; share or download the summary.
- **Context-aware chat** — continue a conversation using the latest scanned document as context.
- **Multilingual interface** — English, Hindi, and Marathi UI support.
- **Local-first experience** — session, preferences, history, and summaries are persisted on-device with AsyncStorage.
- **Resilient demo mode** — useful built-in responses and document summaries are available when an AI key is not configured; Gemini requests rotate through configured models when a quota is reached.
- **Personal controls** — manage language, theme preferences, saved history, and privacy settings in the app.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Navigation | React Navigation (native stack + bottom tabs) |
| AI | Google Gemini REST API, with an optional OpenAI-compatible endpoint |
| Document intake | Expo Image Picker, Document Picker, and File System |
| Storage | AsyncStorage |
| Platforms | iOS, Android, and web |

## Quick start

### Prerequisites

- Node.js 20 or newer
- npm
- Expo Go on an iOS or Android device, or an iOS/Android simulator
- A [Google AI Studio API key](https://aistudio.google.com/apikey) for live Gemini responses (optional; demo mode works without one)

### Install and run

```bash
git clone https://github.com/Ojaszz/legal-ai-assistant.git
cd legal-ai-assistant
npm install
cp .env.example .env
```

Add your key to `.env`:

```dotenv
EXPO_PUBLIC_GEMINI_API_KEY=your_google_ai_studio_key
EXPO_PUBLIC_GEMINI_MODEL=gemini-3.6-flash
```

Then start Expo:

```bash
npm start
```

Use the Expo CLI to open the app on a device, simulator, or web. You can also run a specific target:

```bash
npm run android
npm run ios
npm run web
```

## Configuration

All configuration is read from `.env` at bundle time. Only `EXPO_PUBLIC_*` variables are available to the app, so do not use a secret that must remain private in a client application.

| Variable | Required | Description |
| --- | --- | --- |
| `EXPO_PUBLIC_GEMINI_API_KEY` | No | Google AI Studio API key for live Gemini chat and document analysis. |
| `EXPO_PUBLIC_GEMINI_MODEL` | No | Preferred Gemini model. Defaults to `gemini-3.6-flash`. |
| `EXPO_PUBLIC_AI_BASE_URL` | No | Base URL of an OpenAI-compatible backend (for example, a self-hosted service). When set, it takes precedence over Gemini. |
| `EXPO_PUBLIC_AI_API_KEY` | No | API key for the optional OpenAI-compatible backend. |
| `EXPO_PUBLIC_AI_MODEL` | No | Model name for the optional OpenAI-compatible backend. |

For a production app, route AI requests through a trusted backend. Public environment variables are intentionally visible in client bundles.

## How document analysis works

1. Choose **Camera**, **Photos**, or **Upload PDF** from the OCR tab.
2. The selected asset is prepared and sent to the configured AI service for text extraction and a structured legal summary.
3. Review key points, risks, clauses, and extracted text; then download, share, or bring the summary into chat.

Without an API key, the app keeps the flow usable with a local demo summary. This is helpful for UI evaluation, but it is not real OCR or legal analysis.

## Project structure

```text
.
├── App.js                  # Application providers and root navigation
├── app.json                # Expo application configuration
├── src/
│   ├── components/         # Shared UI components
│   ├── context/            # App state, persistence, and document/chat workflows
│   ├── i18n/               # English, Hindi, and Marathi translations
│   ├── navigation/         # Stack and tab navigators
│   ├── screens/            # App screens
│   ├── services/           # Gemini client and AsyncStorage helpers
│   └── theme/              # Theme tokens and themed-style utilities
└── .env.example            # Safe configuration template
```

## Quality checks

```bash
npx expo-doctor
npx expo export --platform web --clear
```

The project is currently aligned with Expo SDK 58.

## Privacy and limitations

- Local preferences, history, and session state are stored on the device.
- When live AI is enabled, selected document content and chat prompts are sent to the configured AI provider for processing.
- The included login is a local demo flow, not production authentication.
- Review the AI provider's terms, data handling, model behavior, and applicable legal requirements before production use.

## License

No license has been specified yet. Add one before distributing or accepting external contributions.
