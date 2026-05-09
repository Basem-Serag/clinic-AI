# AI Triage Assistant Developer Guide

## 1. Backend Overview

The MVP now uses an Angular frontend plus a simple Express/TypeScript backend in `backend/src`.

The backend owns the controlled chat questionnaire, triage scoring, staff summary generation, mock Dentally submission, and voice/TTS placeholder. OpenAI and Dentally are intentionally mocked or optional. Angular never stores API keys.

## 2. API Endpoints

`GET /api/health`

Returns:

```json
{ "ok": true }
```

`POST /api/chat/message`

Receives the current session, current step, user message or selected option, and answer state. Returns one safe assistant message, next options/input, updated answers, and completion status.

`POST /api/triage/submit`

Validates final triage answers, calculates `RED`, `AMBER`, or `GREEN`, creates a staff summary, simulates Dentally patient/appointment/write behavior, and returns an audit-style result.

`POST /api/voice/speak`

Receives text and returns a backend-owned voice preparation response. The current implementation does not generate audio; it explicitly reports that realistic speech is unavailable and keeps browser speech as the fallback:

```json
{
  "mode": "browser-speech",
  "text": "How severe is your pain?",
  "audioUrl": null,
  "realisticSpeechAvailable": false,
  "fallbackReason": "Realistic speech requires backend TTS audio generation. Browser speech is the current fallback."
}
```

## 3. Request/Response Examples

Chat request:

```json
{
  "sessionId": "session_123",
  "message": "I have tooth pain",
  "selectedOptionId": "tooth-pain",
  "currentStep": "mainConcern",
  "answers": {}
}
```

Chat response:

```json
{
  "sessionId": "session_123",
  "assistantMessage": "This is not a diagnosis. A clinician must review urgent or unclear cases. Please choose your pain score from 0 to 10.",
  "options": [
    { "id": "pain_0_3", "label": "0-3 Mild", "value": 3 },
    { "id": "pain_4_6", "label": "4-6 Moderate", "value": 6 },
    { "id": "pain_7_10", "label": "7-10 Severe", "value": 10 }
  ],
  "nextStep": "painScore",
  "answers": { "mainConcern": "tooth-pain" },
  "isComplete": false
}
```

Triage submit response includes:

```json
{
  "submissionId": "tri_123",
  "urgency": "AMBER",
  "summary": "AMBER triage for Alex Morgan...",
  "dentally": {
    "patientMatchStatus": "matched",
    "appointmentStatus": "found",
    "writeStatus": "success"
  },
  "manualReviewRequired": true
}
```

## 4. How Chat Flow Works

The flow is controlled by `backend/src/data/triage-questions.data.ts`.

Start options are emergency appointment, tooth pain, swelling, broken tooth, lost filling/crown, bleeding, dental trauma, and general question. The backend does not act as a free medical diagnosis chatbot. It only asks configured questions or answers approved FAQ topics.

Angular sends `currentStep`, `selectedOptionId` or typed `message`, and the current `answers`. The backend updates answers, finds the next unanswered question, and returns either quick reply options or input config.

## 5. How Triage Scoring Works

`backend/src/services/triage-scoring.service.ts` applies MVP rules:

- `RED`: difficulty breathing/swallowing, uncontrolled bleeding, severe or worsening swelling, knocked-out tooth, or fever with swelling.
- `AMBER`: pain score 7 or higher, mild swelling, ongoing bleeding, broken tooth with pain indicators, dental trauma, or lost filling/crown with pain indicators.
- `GREEN`: no red flags and low/moderate symptoms.

Every result includes: “This is not a diagnosis. A clinician must review urgent or unclear cases.”

## 6. How Mock Dentally Works

`backend/src/data/mock-patients.data.ts` has one scenario object:

```ts
export const MOCK_DENTALLY_SCENARIO = {
  patientMatch: "matched",
  appointment: "found",
  write: "success"
};
```

The service can simulate exact match, multiple matches, no match, appointment found/missing, and write success/failure.

For local development, Angular shows a small `Mock` dropdown in the chat header. It is controlled by `showDevMockScenarioSwitcher` in `src/environments/environment.ts`.

Use these dropdown values to test the main Dentally paths:

| Dropdown label | Submitted `mockScenario` | Expected result |
| --- | --- | --- |
| Patient matched | `patient-match-found` | Patient lookup found, appointment found, write success |
| Multiple patient matches | `multiple-matches` | Patient lookup multiple, appointment lookup not attempted, write skipped |
| No patient found | `no-match` | Patient lookup not found, appointment lookup not attempted, write skipped |
| Appointment found | `appointment-found` | Patient lookup found, appointment found, write success |
| Appointment missing | `appointment-missing` | Patient lookup found, appointment missing, write success |
| Dentally write success | `write-success` | Patient lookup found, appointment found, write success |
| Dentally write failure | `write-failure` | Patient lookup found, appointment found, write failure |

Changing the dropdown restarts the chat so the next submission uses that scenario. Complete the chat with consent enabled, then check the assistant status messages and result panel.

To disable the UI switcher, set:

```ts
showDevMockScenarioSwitcher: false
```

When the switcher is disabled or omitted, the mock still supports marker text in patient name/email for quick testing: `multi`, `nomatch`, `apptmiss`, `apptfound`, `writesuccess`, or `writefail`.

Direct backend tests can send `mockScenario` to `POST /api/triage/submit` alongside `sessionId` and `answers`.

## 7. How Voice And Avatar Lip-Sync Work

`POST /api/voice/speak` validates text and returns `{ mode, text, audioUrl, realisticSpeechAvailable, fallbackReason }`. Angular calls this before using browser speech synthesis. Realistic speech must be added server-side only, with the backend returning a generated `audioUrl` or stream plus timing metadata; Angular must never receive provider API keys.

Frontend voice playback is owned by `BrowserSpeechVoiceService` behind `VoiceOutputPort`. The voice service is the source of truth for playback state and exposes:

```ts
voiceState$: Observable<VoicePlaybackState>;
isSpeaking$: Observable<boolean>;
```

The state lifecycle is:

```ts
type VoiceState = 'idle' | 'loading' | 'speaking' | 'ended' | 'error';
```

`ChatFlowService` mirrors the current voice service state through the `voiceState` signal and the computed `isSpeaking` signal for template binding. When an assistant message is added, it prepares the text through the backend placeholder when enabled, then calls `voice.speak(text)` if voice is enabled. Any existing utterance is stopped before a new assistant message speaks.

Browser speech behavior:

- Empty text is ignored.
- Unsupported `window.speechSynthesis` reports `error` without blocking chat.
- `SpeechSynthesisUtterance.onstart` sets `speaking`; this is when the mouth animation starts.
- `onend` sets `ended`; this is when the mouth animation stops.
- `onerror` sets `error` and leaves the chat usable.
- `stop()` and chat lifecycle actions set `idle`.
- Closing, minimising, resetting, disabling voice, or destroying the chat window calls `stopVoice()`.

The main lip-sync target is the header hero avatar:

```html
<app-avatar-assistant
  size="hero"
  [isSpeaking]="flow.isSpeaking()"
  [showMouthOverlay]="true"
  [showEqualizer]="true">
</app-avatar-assistant>
```

Assistant message thumbnails and the floating button do not render the mouth overlay. They are secondary avatar instances.

`AvatarAssistantComponent` renders the overlay after the avatar image so it sits above the face:

```html
<div class="avatar__portrait avatar-wrap hero" [class.is-speaking]="isSpeaking">
  <img class="avatar-image" src="assets/images/dentist-avatar-hero.png" alt="" />
  <span class="avatar__mouth" aria-hidden="true"></span>
</div>
```

Tune the mouth position in `src/app/features/ai-triage-chat/components/avatar-assistant/avatar-assistant.component.ts` on `.avatar--hero`:

```scss
--mouth-left: 50.3%;
--mouth-top: 48.9%;
--mouth-width: 24px;
--mouth-closed-height: 5px;
--mouth-open-height: 18px;
```

These values are based on the rendered hero crop, not the raw PNG coordinates. If `public/assets/images/dentist-avatar-hero.png`, the hero crop, or the header dimensions change, inspect the live browser DOM and retune `--mouth-left` and `--mouth-top`.

Troubleshooting browser speech:

- Chrome and Edge usually support `speechSynthesis`; some mobile browsers are inconsistent.
- Browsers may block speech until the user has interacted with the page.
- System voices can take time to load or can be disabled at OS level.
- If speech is unavailable, the UI shows a voice error but continues the triage flow.
- Check the browser console for speech synthesis errors and confirm voice is toggled on in the chat header.
- While speech is active, confirm `.avatar--hero.avatar--speaking` exists and `.avatar__mouth` has non-zero opacity.
- Inspect `.avatar__portrait` for `overflow`, `.avatar-image` for rendered size and transform, and `.avatar__mouth` for `z-index`, `left`, and `top`.
- Confirm the status pill changes to `Speaking` and returns to `Ready` after `onend`, reset, close, minimise, or voice-off.

CSS lip-sync limitations:

- It does not know phonemes, visemes, volume, or timing inside the utterance.
- It can only animate a synthetic mouth over the static smile.
- It is suitable as MVP feedback, not as realistic facial animation.

Future upgrade path:

- Real TTS audio generated by the backend.
- TTS viseme timing streamed with the audio.
- A Rive, Live2D, or Three.js avatar with mouth poses or blend shapes.

## 8. How Angular Connects To Backend

Angular config lives in `src/environments/environment.ts`:

```ts
apiBaseUrl: 'http://localhost:3000/api'
```

Services:

- `ChatApiService` calls `/api/chat/message`.
- `TriageApiService` calls `/api/triage/submit`.
- `VoiceApiService` calls `/api/voice/speak`.

`ChatFlowService` tries the backend first and falls back to the existing local mock services if the backend is unavailable.

## 9. How To Run Frontend And Backend Together

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
npm start
```

Frontend runs at `http://127.0.0.1:4310`. Backend runs at `http://localhost:3000`. CORS is limited by `FRONTEND_ORIGINS` in `backend/.env.example`; development mode also accepts local `localhost` and `127.0.0.1` origins on alternate ports.

## 10. Chat UI Theme And Branding

The chat assistant uses a professional dental clinic theme defined as CSS variables in `src/styles.scss`:

```scss
--clinic-navy: #061A33;
--clinic-teal: #008C8C;
--clinic-teal-dark: #006F73;
--clinic-cyan: #2ED3D0;
--clinic-light: #F6FBFC;
--clinic-surface: #FFFFFF;
--clinic-border: #D7EEF0;
--clinic-text: #102033;
--clinic-muted: #5D6B7A;
--clinic-danger-bg: #FFF1F3;
--clinic-danger-border: #F8B4C0;
--clinic-danger-text: #A01535;
```

Use these tokens for new chat UI work instead of local one-off colors. The current palette is teal, navy, white, and light blue so the assistant feels calm and healthcare appropriate.

The chat UI is structured as:

- `ChatFabComponent`: compact floating `Live chat` pill with a small assistant avatar.
- `ChatWindowComponent`: fixed desktop widget with a header, scrollable body, and normal flex footer.
- `AvatarAssistantComponent`: shared avatar for header, assistant message rows, and floating button.
- `ChatMessageComponent`: assistant, user, warning, status, and result bubble presentation.
- `ChatOptionsComponent` and `ChatInputComponent`: quick replies and typed input in the footer.

The modal uses a strict header/body/footer layout:

```html
<section class="window-shell">
  <header class="window-header"></header>
  <main class="chat-body">
    <section class="messages"></section>
  </main>
  <footer class="window-footer"></footer>
</section>
```

Only `.chat-body` scrolls. The footer is part of the flex column and uses `flex-shrink: 0`, so quick replies do not sit on top of the latest assistant question. `.chat-body` uses `min-height: 0`, and `.messages` keeps bottom padding so the current active question remains visible above the action area. `ChatWindowComponent.ngAfterViewChecked()` tracks message, typing, loading, option, input, and result changes and scrolls the body to the bottom after each rendered update.

The large dentist avatar is integrated into the header through `.assistant-hero`, a dedicated visual panel in the first grid column of `.window-header`. The header owns all avatar positioning with `position: relative` and `overflow: hidden`; the chat body starts after the header and is never covered by the avatar. Decorative circles and a navy-to-teal gradient sit behind the image so the character reads as part of the chat chrome instead of a pasted layer. The hero crop intentionally enlarges the upper body and face so the mouth animation is visible.

The compact dentist avatar asset is stored at:

```text
src/assets/images/dentist-avatar.png
```

The larger header cutout is stored at:

```text
src/assets/images/dentist-avatar-hero.png
```

Angular is configured in `angular.json` to serve `src/assets` at `/assets`. To replace the compact avatar, overwrite `src/assets/images/dentist-avatar.png` with a square PNG using the same filename. To replace the modal hero, overwrite `src/assets/images/dentist-avatar-hero.png` with a transparent PNG cutout. Use a friendly dental professional in a white coat or teal scrubs, with no text, logos, or busy background. Keep the hero image vertically framed so the face remains inside a 210-260px desktop header panel and a 120-160px mobile panel. If an avatar image fails to load, `AvatarAssistantComponent` shows a clean `CA` fallback circle.

`AvatarAssistantComponent` accepts:

```ts
@Input() size: 'thumb' | 'fab' | 'hero' = 'hero';
@Input() isSpeaking = false;
@Input() showMouthOverlay = false;
@Input() showEqualizer = false;
@Input() status: 'ready' | 'thinking' | 'speaking' = 'ready';
```

Use `size="hero"` in the header, `size="fab"` in the floating button, and `size="thumb"` beside assistant bubbles. Only the header passes `[showMouthOverlay]="true"` and `[showEqualizer]="true"`, so the main avatar is the speaking focus. Message thumbnails intentionally do not animate their mouths. The component still maps older `lg/md/sm`, `hero`, `compact`, and `speaking` inputs for compatibility.

The speaking mouth is a CSS overlay inside `.avatar__portrait`. It is hidden when idle and appears only while `.avatar--speaking` is present. The current image coordinates are defined as CSS variables in `AvatarAssistantComponent`:

```scss
--mouth-left: 50.4%;
--mouth-top: 44.8%;
--mouth-width: 22px;
--mouth-closed-height: 5px;
--mouth-open-height: 18px;
```

These values are for the cropped hero presentation, not the raw PNG dimensions. The hero image is enlarged inside `.avatar--hero .avatar__portrait`, so tune the overlay in the rendered browser view. If the image is replaced, open the chat, trigger speech, and adjust `--mouth-left`, `--mouth-top`, `--mouth-width`, `--mouth-closed-height`, and `--mouth-open-height` until the overlay sits over the visible mouth. If exact positioning is hard, replace the asset with a front-facing PNG where the mouth is larger and clearer; keep the overlay and add a secondary speaking indicator near the mouth if needed.

While speaking, the hero avatar also shows a soft glow, a subtle head/shoulder pulse, the equalizer bars, and the header status pill changes from `Ready` to `Speaking`. These are supporting cues only; the mouth overlay remains the primary MVP lip-sync indicator.

Chat modal size is controlled in `ChatWindowComponent`:

- Desktop width: `.window-shell { width: min(720px, calc(100vw - 1.5rem)); }`
- Desktop max height: `.window-shell { max-height: 78vh; }`
- Mobile layout: the `@media (max-width: 640px)` block makes the modal full width and near full screen.

Future real lip-sync upgrade path:

- Keep TTS generation in the backend.
- Return audio URLs or streams plus timing metadata to Angular.
- Add visemes from a provider such as Azure TTS, or generate approximate mouth cues server-side.
- Replace the CSS mouth overlay with timed mouth shapes, canvas, SVG, or a Three.js/avatar blend-shape renderer.
- Keep a no-audio fallback so triage remains usable when playback is blocked.

Assistant branding text is in `ChatWindowComponent`:

- Title: `Clinic Assistant`
- Subtitle: `Emergency triage and callback requests`
- Status pill: `Ready`
- Floating button text: `Live chat` in `ChatFabComponent`

For local development, the mock Dentally scenario dropdown is shown only when `showDevMockScenarioSwitcher` is enabled in `src/environments/environment.ts`. Changing the dropdown restarts the chat so the next triage submission uses the selected scenario. The dropdown is a development control only; backend mock behavior remains available through submitted `mockScenario` values.

## 11. How To Later Add OpenAI Securely

Keep OpenAI calls in the backend. Add `OPENAI_API_KEY` to `backend/.env`, never Angular. Validate requests with Zod, use a controlled system prompt, keep the questionnaire deterministic, and only allow approved clinical wording. Do not let model output replace clinician review.

## 12. How To Later Add Dentally Securely

Keep Dentally credentials in `backend/.env`. Replace `MockDentallyService` with a real adapter that handles patient matching, appointment lookup, timeline writes, retries, audit logging, and manual review states. Angular should only receive safe statuses and references.

## Manual Test Steps

1. Start backend and frontend.
2. Open the Angular app and open the chat.
3. Choose “I have tooth pain”.
4. Pick `7-10 Severe`, no red flags, enter patient details, and consent.
5. Confirm the result panel shows `AMBER`, a staff summary, and simulated Dentally status.
6. Repeat with severe swelling or breathing/swallowing difficulty and confirm `RED`.
7. Stop the backend and repeat; the Angular fallback should still complete locally.

Additional UI and voice checks:

1. Close and reopen the chat.
2. Minimise the chat and confirm speech stops.
3. Reset the chat and confirm the conversation restarts cleanly.
4. Choose a quick reply and confirm assistant speech starts when voice is on.
5. Turn voice off and confirm speech stops and future messages do not speak.
6. Confirm the header avatar and latest assistant message avatar animate only while speech is active.
7. Use the mock scenario dropdown and confirm changing it restarts the chat.
8. Check mobile width and confirm the modal is near full-screen, the footer wraps, and text does not overlap.

## Build Commands

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
npm run build
```
