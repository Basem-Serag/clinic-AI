import { TriageQuestion } from '../models/triage.models';

const YES_NO_OPTIONS = [
  { id: 'yes', label: 'Yes', value: true },
  { id: 'no', label: 'No', value: false },
] as const;

export const TRIAGE_QUESTIONS: ReadonlyArray<TriageQuestion> = [
  {
    id: 'mainConcern',
    prompt: "Hi, I'm the clinic assistant. How can I help today?",
    mode: 'options',
    options: [
      { id: 'emergency-appointment', label: 'I need an emergency appointment', value: 'emergency-appointment' },
      { id: 'tooth-pain', label: 'I have tooth pain', value: 'tooth-pain' },
      { id: 'swelling', label: 'I have swelling', value: 'swelling' },
      { id: 'broken-tooth', label: 'I broke a tooth', value: 'broken-tooth' },
      { id: 'lost-filling-crown', label: 'I lost a filling or crown', value: 'lost-filling-crown' },
      { id: 'bleeding', label: 'I have bleeding', value: 'bleeding' },
      { id: 'dental-trauma', label: 'I had dental trauma', value: 'dental-trauma' },
      { id: 'general-question', label: 'I have a general question', value: 'general-question' },
    ],
  },
  {
    id: 'painScore',
    prompt: 'Please choose your pain score from 0 to 10.',
    mode: 'options',
    options: [
      { id: '0', label: '0', value: 0 },
      { id: '1-3', label: '1-3', value: 3 },
      { id: '4-6', label: '4-6', value: 6 },
      { id: '7-8', label: '7-8', value: 8 },
      { id: '9-10', label: '9-10', value: 10 },
    ],
  },
  {
    id: 'swelling',
    prompt: 'Do you currently have swelling?',
    mode: 'options',
    options: [
      { id: 'none', label: 'No swelling', value: 'none' },
      { id: 'mild', label: 'Mild swelling', value: 'mild' },
      { id: 'severe', label: 'Severe or worsening swelling', value: 'severe' },
    ],
  },
  {
    id: 'bleeding',
    prompt: 'How much bleeding are you having?',
    mode: 'options',
    options: [
      { id: 'none', label: 'None', value: 'none' },
      { id: 'mild', label: 'Mild', value: 'mild' },
      { id: 'ongoing', label: 'Ongoing', value: 'ongoing' },
      { id: 'uncontrolled', label: 'Uncontrolled', value: 'uncontrolled' },
    ],
  },
  {
    id: 'trauma',
    prompt: 'Have you had recent dental trauma?',
    mode: 'options',
    options: [
      { id: 'none', label: 'No trauma', value: 'none' },
      { id: 'minor', label: 'Minor trauma', value: 'minor' },
      { id: 'serious', label: 'Serious trauma', value: 'serious' },
    ],
  },
  { id: 'feverOrUnwell', prompt: 'Do you have fever or feel generally unwell?', mode: 'options', options: YES_NO_OPTIONS },
  {
    id: 'difficultyBreathingOrSwallowing',
    prompt: 'Do you have difficulty breathing or swallowing?',
    mode: 'options',
    options: YES_NO_OPTIONS,
  },
  { id: 'knockedOutTooth', prompt: 'Has a tooth been knocked out?', mode: 'options', options: YES_NO_OPTIONS },
  { id: 'brokenTooth', prompt: 'Do you currently have a broken tooth?', mode: 'options', options: YES_NO_OPTIONS },
  { id: 'lostFillingOrCrown', prompt: 'Have you lost a filling or crown?', mode: 'options', options: YES_NO_OPTIONS },
  {
    id: 'symptomsDuration',
    prompt: 'How long have your symptoms been present?',
    mode: 'options',
    options: [
      { id: 'today', label: 'Started today', value: 'today' },
      { id: '1-2-days', label: '1-2 days', value: '1-2-days' },
      { id: '3-7-days', label: '3-7 days', value: '3-7-days' },
      { id: 'over-week', label: 'More than a week', value: 'over-week' },
    ],
  },
  { id: 'name', prompt: 'Please share your full name.', mode: 'input', inputType: 'text', placeholder: 'Full name' },
  { id: 'dateOfBirth', prompt: 'Please share your date of birth.', mode: 'input', inputType: 'date' },
  {
    id: 'phone',
    prompt: 'What is the best phone number to call you on?',
    mode: 'input',
    inputType: 'tel',
    placeholder: 'Phone number',
  },
  {
    id: 'email',
    prompt: 'What is your email address?',
    mode: 'input',
    inputType: 'email',
    placeholder: 'name@example.com',
  },
  {
    id: 'preferredCallbackTime',
    prompt: 'When would you prefer a callback?',
    mode: 'options',
    options: [
      { id: 'asap', label: 'As soon as possible', value: 'asap' },
      { id: 'morning', label: 'Morning', value: 'morning' },
      { id: 'afternoon', label: 'Afternoon', value: 'afternoon' },
      { id: 'evening', label: 'Evening', value: 'evening' },
    ],
  },
  {
    id: 'consent',
    prompt: 'Do you consent to the clinic reviewing this triage summary and contacting you?',
    mode: 'options',
    options: YES_NO_OPTIONS,
  },
];
