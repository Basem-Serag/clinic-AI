# Emergency Triage Component Refactoring

## Overview
The triage modal component has been refactored from a single large component (622 lines of HTML) into smaller, reusable child components for better maintainability and code organization.

## Component Structure

### Main Component
- **`triage-modal.component.ts`** - Main orchestrator component
- **`triage-modal-simplified.component.html`** - Simplified template (127 lines, down from 622)

### Child Components

#### 1. **TriageStepHeaderComponent** (`triage-step-header.component.ts`)
**Purpose:** Displays the modal header with progress bar and close button

**Inputs:**
- `clinicName: string` - Name of the clinic
- `currentStep: number` - Current step number
- `maxSteps: number` - Total number of steps
- `progress: number` - Progress percentage (0-100)
- `showResult: boolean` - Whether to show results (hides progress bar)
- `closeHandler: () => void` - Function to call when close button is clicked

**Usage:**
```html
<lib-triage-step-header
  [clinicName]="config().clinicName"
  [currentStep]="currentStep()"
  [maxSteps]="config().maxSteps"
  [progress]="progress()"
  [showResult]="!!triageResult()"
  [closeHandler]="close.bind(this)">
</lib-triage-step-header>
```

---

#### 2. **TriageRadioQuestionComponent** (`triage-radio-question.component.ts`)
**Purpose:** Displays a question with radio button options

**Inputs:**
- `title: string` - Question title
- `subtitle?: string` - Optional subtitle text
- `options: RadioOption[]` - Array of radio options
- `control: FormControl` - Form control for the radio group

**RadioOption Interface:**
```typescript
interface RadioOption {
  value: string;
  label: string;
  description?: string;
}
```

**Usage:**
```html
<lib-triage-radio-question
  title="How severe is your pain?"
  [options]="painSeverityOptions"
  [control]="triageForm.controls.painSeverity">
</lib-triage-radio-question>
```

**Used for Steps:** 1 (Pain Severity), 3 (Pain Duration), 4 (When Started), 6 (Pain Type)

---

#### 3. **TriageCheckboxQuestionComponent** (`triage-checkbox-question.component.ts`)
**Purpose:** Displays a question with multiple checkbox options

**Inputs:**
- `title: string` - Question title
- `subtitle?: string` - Optional subtitle text
- `options: CheckboxOption[]` - Array of checkbox options
- `formGroup: FormGroup` - Form group containing checkbox controls
- `gridLayout?: boolean` - Whether to use grid layout (default: false)

**CheckboxOption Interface:**
```typescript
interface CheckboxOption {
  controlName: string;
  label: string;
}
```

**Usage:**
```html
<lib-triage-checkbox-question
  title="Which area is affected?"
  subtitle="Select all that apply"
  [options]="painLocationOptions"
  [formGroup]="triageForm.controls.painLocation"
  [gridLayout]="true">
</lib-triage-checkbox-question>
```

**Used for Steps:** 2 (Pain Location), 7 (Additional Symptoms)

---

#### 4. **TriageConditionalInputComponent** (`triage-conditional-input.component.ts`)
**Purpose:** Displays questions with conditional follow-up inputs

**Inputs:**
- `questionType: 'tooth' | 'painkillers'` - Type of conditional question
- `formGroup: FormGroup` - Form group containing all related controls

**Question Types:**
- **`tooth`** - "Can you specify which tooth?" with optional tooth number input
- **`painkillers`** - "Have you taken any painkillers?" with conditional fields for names and effectiveness

**Usage:**
```html
<lib-triage-conditional-input
  questionType="tooth"
  [formGroup]="triageForm">
</lib-triage-conditional-input>
```

**Used for Steps:** 5 (Specific Tooth), 8 (Painkillers)

---

#### 5. **TriagePatientInfoComponent** (`triage-patient-info.component.ts`)
**Purpose:** Collects patient contact information

**Inputs:**
- `formGroup: FormGroup` - Form group containing patient info controls

**Fields Collected:**
- Full Name (required)
- Phone Number (required)
- Email Address (required)
- Date of Birth (required)
- Registered Patient Status (required)

**Usage:**
```html
<lib-triage-patient-info
  [formGroup]="triageForm">
</lib-triage-patient-info>
```

**Used for Step:** 9 (Patient Information)

---

#### 6. **TriageResultComponent** (`triage-result.component.ts`)
**Purpose:** Displays triage results and booking options

**Inputs:**
- `result: TriageResult` - Triage result object
- `patientSummary: PatientSummary` - Patient information summary
- `clinicPhone: string` - Clinic phone number
- `emergencySlots?: EmergencySlot[]` - Available emergency slots (for severe cases)
- `hasDuplicateBooking?: boolean` - Whether patient has existing booking
- `allSlotsBooked?: boolean` - Whether all slots are booked

**Outputs:**
- `bookSlot: EventEmitter<string>` - Emits slot ID when booking
- `close: EventEmitter<void>` - Emits when close button clicked

**Interfaces:**
```typescript
interface TriageResult {
  severity: 'severe' | 'moderate' | 'mild';
  urgency: string;
  message: string;
}

interface PatientSummary {
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  painSeverity: string;
  isRegisteredPatient: string;
  dateOfBirth: string;
}

interface EmergencySlot {
  id: string;
  time: string;
  available: boolean;
}
```

**Usage:**
```html
<lib-triage-result
  [result]="triageResult()!"
  [patientSummary]="getPatientSummary()"
  [clinicPhone]="config().clinicPhone"
  [emergencySlots]="triageState.emergencySlots()"
  [hasDuplicateBooking]="triageState.hasDuplicateBooking()"
  [allSlotsBooked]="triageState.allSlotsBooked()"
  (bookSlot)="bookSlot($event)"
  (close)="close()">
</lib-triage-result>
```

---

#### 7. **TriageFooterComponent** (`triage-footer.component.ts`)
**Purpose:** Navigation buttons (Close, Previous, Next/Complete)

**Inputs:**
- `currentStep: number` - Current step number
- `maxSteps: number` - Total number of steps
- `canProceed: boolean` - Whether next button should be enabled

**Outputs:**
- `close: EventEmitter<void>` - Close button clicked
- `previous: EventEmitter<void>` - Previous button clicked
- `next: EventEmitter<void>` - Next/Complete button clicked

**Usage:**
```html
<lib-triage-footer
  [currentStep]="currentStep()"
  [maxSteps]="config().maxSteps"
  [canProceed]="canProceed()"
  (close)="close()"
  (previous)="previousStep()"
  (next)="nextStep()">
</lib-triage-footer>
```

---

## Benefits of Refactoring

### 1. **Improved Maintainability**
- Each component has a single, clear responsibility
- Easier to locate and fix bugs
- Changes to one question type don't affect others

### 2. **Better Reusability**
- Question components can be reused in other forms
- Easy to add new question types
- Consistent UI patterns across the application

### 3. **Enhanced Testability**
- Each component can be tested in isolation
- Smaller, focused unit tests
- Easier to mock dependencies

### 4. **Reduced Complexity**
- Main component reduced from 622 to 127 lines of HTML
- Logic is distributed across focused components
- Easier to understand and reason about

### 5. **Better Developer Experience**
- Clear component boundaries
- Self-documenting through component names
- Easier onboarding for new developers

---

## Migration Guide

### Original Structure
```
triage-modal.component.ts (339 lines)
triage-modal.component.html (622 lines)
```

### New Structure
```
triage-modal.component.ts (407 lines) - includes option arrays
triage-modal-simplified.component.html (127 lines)
+ 7 child components (average 80 lines each)
```

### Key Changes in Main Component

1. **Added Imports:**
```typescript
import { TriageStepHeaderComponent } from './triage-step-header.component';
import { TriageRadioQuestionComponent, RadioOption } from './triage-radio-question.component';
// ... other child components
```

2. **Added Option Arrays:**
```typescript
painSeverityOptions: RadioOption[] = [
  { value: 'mild', label: 'Mild', description: '...' },
  // ...
];
```

3. **Added Helper Method:**
```typescript
getPatientSummary(): PatientSummary {
  return {
    patientName: this.triageForm.value.patientName || '',
    // ...
  };
}
```

4. **Updated Template Reference:**
```typescript
templateUrl: './triage-modal-simplified.component.html'
```

---

## File Organization

```
libs/emergency-triage/src/lib/components/
├── index.ts                                    # Barrel export
├── triage-modal.component.ts                   # Main component
├── triage-modal.component.html                 # Original template (kept for reference)
├── triage-modal-simplified.component.html      # New simplified template
├── triage-modal.component.scss                 # Styles (unchanged)
├── triage-step-header.component.ts             # Header with progress
├── triage-radio-question.component.ts          # Radio button questions
├── triage-checkbox-question.component.ts       # Checkbox questions
├── triage-conditional-input.component.ts       # Conditional inputs
├── triage-patient-info.component.ts            # Patient information form
├── triage-result.component.ts                  # Results display
└── triage-footer.component.ts                  # Navigation footer
```

---

## Future Enhancements

### Potential Improvements
1. **Add animations** between steps using Angular animations
2. **Create a generic question component** that can handle all question types
3. **Add validation feedback** components for better UX
4. **Extract slot booking** into a separate component
5. **Add loading states** for async operations
6. **Implement accessibility** improvements (ARIA labels, keyboard navigation)

### Additional Components to Consider
- `TriageProgressIndicator` - Visual step indicator
- `TriageValidationMessage` - Consistent validation messages
- `TriageSlotPicker` - Reusable slot selection component
- `TriageConfirmationDialog` - Booking confirmation modal

---

## Testing Strategy

### Unit Tests
Each child component should have:
- Input property tests
- Output event tests
- Conditional rendering tests
- Accessibility tests

### Integration Tests
- Test step navigation flow
- Test form validation across steps
- Test result calculation
- Test slot booking flow

### E2E Tests
- Complete triage flow for each severity level
- Duplicate booking prevention
- All slots booked scenario
- Form validation errors

---

## Notes

- The original HTML template is preserved as `triage-modal.component.html` for reference
- All functionality remains identical to the original implementation
- No breaking changes to the public API
- Styles remain in the original `triage-modal.component.scss` file
- All child components are standalone and can be used independently
