# Triage Modal Component Hierarchy

## Visual Structure

```
┌─────────────────────────────────────────────────────────────┐
│                  TriageModalComponent                        │
│                   (Main Orchestrator)                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         TriageStepHeaderComponent                   │    │
│  │  • Clinic name                                      │    │
│  │  • Progress bar (Step X of 9)                      │    │
│  │  • Close button                                     │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │           Scrollable Content Area                   │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 1: TriageRadioQuestionComponent        │  │    │
│  │  │  • Pain Severity (4 options)                 │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 2: TriageCheckboxQuestionComponent     │  │    │
│  │  │  • Pain Location (4 checkboxes, grid)       │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 3: TriageRadioQuestionComponent        │  │    │
│  │  │  • Pain Duration (2 options)                 │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 4: TriageRadioQuestionComponent        │  │    │
│  │  │  • When Pain Started (4 options)             │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 5: TriageConditionalInputComponent     │  │    │
│  │  │  • Specific Tooth (checkbox + text input)    │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 6: TriageRadioQuestionComponent        │  │    │
│  │  │  • Pain Type (3 options)                     │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 7: TriageCheckboxQuestionComponent     │  │    │
│  │  │  • Additional Symptoms (5 checkboxes)        │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 8: TriageConditionalInputComponent     │  │    │
│  │  │  • Painkillers (radio + conditional inputs)  │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Step 9: TriagePatientInfoComponent          │  │    │
│  │  │  • Name, Phone, Email, DOB                   │  │    │
│  │  │  • Registered Patient Status                 │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Result: TriageResultComponent               │  │    │
│  │  │  • Severity badge                            │  │    │
│  │  │  • Patient summary                           │  │    │
│  │  │  • Emergency slots (if severe)               │  │    │
│  │  │  • Contact information                       │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         TriageFooterComponent                       │    │
│  │  [Close] [Previous]              [Next/Complete]   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Component Reuse Pattern

### TriageRadioQuestionComponent
Used 4 times for different steps:
- **Step 1:** Pain Severity (4 options with descriptions)
- **Step 3:** Pain Duration (2 options with descriptions)
- **Step 4:** When Pain Started (4 options, no descriptions)
- **Step 6:** Pain Type (3 options with descriptions)

### TriageCheckboxQuestionComponent
Used 2 times for different steps:
- **Step 2:** Pain Location (4 checkboxes, **grid layout**)
- **Step 7:** Additional Symptoms (5 checkboxes, **list layout**)

### TriageConditionalInputComponent
Used 2 times for different question types:
- **Step 5:** Specific Tooth (checkbox → text input)
- **Step 8:** Painkillers (radio → text input + radio)

### Single-Use Components
- **TriageStepHeaderComponent** - Always visible (except on result)
- **TriagePatientInfoComponent** - Step 9 only
- **TriageResultComponent** - After completion
- **TriageFooterComponent** - Always visible (except on result)

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  TriageModalComponent                        │
│                                                              │
│  State Management:                                           │
│  • triageForm: FormGroup (reactive form)                    │
│  • currentStep: Signal<number>                              │
│  • progress: Signal<number>                                 │
│  • triageResult: Signal<TriageResult | null>               │
│  • canProceed: Computed<boolean>                            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Data Flow: Parent → Child (Inputs)                  │  │
│  │                                                        │  │
│  │  1. Form Controls → Question Components               │  │
│  │     triageForm.controls.painSeverity → RadioQuestion  │  │
│  │                                                        │  │
│  │  2. Options Arrays → Question Components              │  │
│  │     painSeverityOptions → RadioQuestion               │  │
│  │                                                        │  │
│  │  3. State Signals → Header/Footer                     │  │
│  │     currentStep() → Header, Footer                    │  │
│  │     canProceed() → Footer                             │  │
│  │                                                        │  │
│  │  4. Result Data → Result Component                    │  │
│  │     triageResult() → TriageResultComponent            │  │
│  │     getPatientSummary() → TriageResultComponent       │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Data Flow: Child → Parent (Outputs)                 │  │
│  │                                                        │  │
│  │  1. Navigation Events                                 │  │
│  │     Footer.next → nextStep()                          │  │
│  │     Footer.previous → previousStep()                  │  │
│  │     Footer.close → close()                            │  │
│  │                                                        │  │
│  │  2. Booking Events                                    │  │
│  │     Result.bookSlot → bookSlot(slotId)               │  │
│  │     Result.close → close()                            │  │
│  │                                                        │  │
│  │  3. Form Changes (automatic via FormControl)         │  │
│  │     All question components update form directly      │  │
│  │     Form changes trigger validation                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Component Communication

### 1. Parent → Child (Input Bindings)
```typescript
// Example: Radio Question
<lib-triage-radio-question
  [title]="'How severe is your pain?'"        // Static string
  [options]="painSeverityOptions"              // Component property
  [control]="triageForm.controls.painSeverity" // Form control
/>
```

### 2. Child → Parent (Output Events)
```typescript
// Example: Footer Navigation
<lib-triage-footer
  (next)="nextStep()"      // Event binding
  (previous)="previousStep()"
  (close)="close()"
/>
```

### 3. Two-Way Binding (Form Controls)
```typescript
// Form controls are shared references
// Changes in child components automatically update parent form
triageForm.controls.painSeverity.valueChanges.subscribe(...)
```

## Styling Strategy

All components share the same stylesheet:
```typescript
// Main component
styleUrls: ['./triage-modal.component.scss']

// Child components
styles: [] // No separate styles, inherit from parent
```

**Benefits:**
- Consistent styling across all components
- Single source of truth for styles
- Easier to maintain theme
- Smaller bundle size

## Testing Strategy

### Unit Tests per Component

```
TriageModalComponent (Integration)
├── Should render header
├── Should navigate between steps
├── Should validate each step
├── Should calculate triage result
└── Should handle slot booking

TriageStepHeaderComponent
├── Should display clinic name
├── Should show progress bar
├── Should hide progress on result
└── Should emit close event

TriageRadioQuestionComponent
├── Should render all options
├── Should update form control
├── Should show descriptions
└── Should highlight selected option

TriageCheckboxQuestionComponent
├── Should render in grid/list layout
├── Should allow multiple selections
└── Should update form group

TriageConditionalInputComponent
├── Should show/hide conditional inputs
├── Should handle tooth question type
└── Should handle painkillers question type

TriagePatientInfoComponent
├── Should render all input fields
├── Should validate required fields
└── Should handle registered patient status

TriageResultComponent
├── Should display correct severity badge
├── Should show patient summary
├── Should render emergency slots
├── Should handle duplicate booking
└── Should emit booking events

TriageFooterComponent
├── Should disable previous on step 1
├── Should disable next when invalid
├── Should show "Complete" on last step
└── Should emit navigation events
```

## Performance Considerations

### Lazy Loading
All child components are standalone and can be lazy loaded if needed:
```typescript
const TriageRadioQuestion = await import('./triage-radio-question.component');
```

### Change Detection
- All components use default change detection
- Form controls trigger updates automatically
- Signals provide efficient reactivity

### Bundle Size
- **Before:** 1 large component (~40KB HTML)
- **After:** 8 smaller components (~20KB total HTML)
- Tree-shaking removes unused components

## Accessibility

Each component maintains accessibility:
- **Semantic HTML** (labels, buttons, inputs)
- **ARIA attributes** (aria-label, aria-modal)
- **Keyboard navigation** (tab order, enter/space)
- **Screen reader support** (descriptive labels)

## Future Enhancements

### Potential Component Additions
```
TriageModalComponent
├── TriageStepHeaderComponent ✅
├── TriageProgressIndicator (NEW)
│   └── Visual step dots/numbers
├── TriageQuestionWrapper (NEW)
│   ├── TriageRadioQuestionComponent ✅
│   ├── TriageCheckboxQuestionComponent ✅
│   └── TriageConditionalInputComponent ✅
├── TriageValidationMessage (NEW)
│   └── Consistent error display
├── TriagePatientInfoComponent ✅
├── TriageResultComponent ✅
│   └── TriageSlotPicker (NEW)
│       └── Enhanced slot selection
└── TriageFooterComponent ✅
```
