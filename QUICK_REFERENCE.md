# Triage Components Quick Reference

## Import All Components
```typescript
import {
  TriageModalComponent,
  TriageStepHeaderComponent,
  TriageRadioQuestionComponent,
  TriageCheckboxQuestionComponent,
  TriageConditionalInputComponent,
  TriagePatientInfoComponent,
  TriageResultComponent,
  TriageFooterComponent
} from '@your-workspace/emergency-triage/components';
```

## Component Cheat Sheet

### 🎯 TriageRadioQuestionComponent
**When to use:** Single-choice questions
```html
<lib-triage-radio-question
  title="Question text"
  subtitle="Optional subtitle"
  [options]="[
    { value: 'option1', label: 'Label 1', description: 'Optional' },
    { value: 'option2', label: 'Label 2' }
  ]"
  [control]="formControl">
</lib-triage-radio-question>
```

### ☑️ TriageCheckboxQuestionComponent
**When to use:** Multiple-choice questions
```html
<lib-triage-checkbox-question
  title="Question text"
  subtitle="Select all that apply"
  [options]="[
    { controlName: 'option1', label: 'Label 1' },
    { controlName: 'option2', label: 'Label 2' }
  ]"
  [formGroup]="formGroup"
  [gridLayout]="true">
</lib-triage-checkbox-question>
```

### 🔀 TriageConditionalInputComponent
**When to use:** Questions with follow-up inputs
```html
<!-- For tooth question -->
<lib-triage-conditional-input
  questionType="tooth"
  [formGroup]="formGroup">
</lib-triage-conditional-input>

<!-- For painkillers question -->
<lib-triage-conditional-input
  questionType="painkillers"
  [formGroup]="formGroup">
</lib-triage-conditional-input>
```

### 👤 TriagePatientInfoComponent
**When to use:** Collecting patient information
```html
<lib-triage-patient-info
  [formGroup]="formGroup">
</lib-triage-patient-info>
```

### 📊 TriageResultComponent
**When to use:** Displaying triage results
```html
<lib-triage-result
  [result]="{ severity: 'severe', urgency: 'Immediate', message: '...' }"
  [patientSummary]="{ patientName: '...', ... }"
  [clinicPhone]="'555-0000'"
  [emergencySlots]="slots"
  [hasDuplicateBooking]="false"
  [allSlotsBooked]="false"
  (bookSlot)="onBookSlot($event)"
  (close)="onClose()">
</lib-triage-result>
```

### 🎚️ TriageStepHeaderComponent
**When to use:** Modal header with progress
```html
<lib-triage-step-header
  [clinicName]="'Clinic Name'"
  [currentStep]="1"
  [maxSteps]="9"
  [progress]="11"
  [showResult]="false"
  [closeHandler]="closeFunction">
</lib-triage-step-header>
```

### 🦶 TriageFooterComponent
**When to use:** Navigation buttons
```html
<lib-triage-footer
  [currentStep]="1"
  [maxSteps]="9"
  [canProceed]="true"
  (close)="onClose()"
  (previous)="onPrevious()"
  (next)="onNext()">
</lib-triage-footer>
```

## Common Patterns

### Creating Option Arrays
```typescript
// Radio options
painSeverityOptions: RadioOption[] = [
  { 
    value: 'mild', 
    label: 'Mild', 
    description: 'Noticeable but manageable' 
  },
  { value: 'moderate', label: 'Moderate' }
];

// Checkbox options
symptomsOptions: CheckboxOption[] = [
  { controlName: 'hasSwelling', label: 'Swelling' },
  { controlName: 'hasFever', label: 'Fever' }
];
```

### Form Group Structure
```typescript
triageForm = new FormGroup({
  // Radio controls
  painSeverity: new FormControl(null),
  
  // Checkbox group
  painLocation: new FormGroup({
    upperRight: new FormControl(false),
    upperLeft: new FormControl(false)
  }),
  
  // Conditional controls
  specificTooth: new FormControl(false),
  toothNumber: new FormControl(''),
  
  // Patient info
  patientName: new FormControl('', [Validators.required]),
  patientEmail: new FormControl('', [Validators.required, Validators.email])
});
```

### Step Validation
```typescript
validateStep(step: number): boolean {
  switch (step) {
    case 1: return this.form.controls.painSeverity.value !== null;
    case 2: return Object.values(this.form.controls.painLocation.controls)
                    .some(c => c.value === true);
    case 5: return !this.form.controls.specificTooth.value || 
                   this.form.controls.toothNumber.value.trim() !== '';
    case 9: return this.form.valid;
    default: return true;
  }
}
```

## TypeScript Interfaces

```typescript
// Radio options
interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

// Checkbox options
interface CheckboxOption {
  controlName: string;
  label: string;
}

// Triage result
interface TriageResult {
  severity: 'severe' | 'moderate' | 'mild';
  urgency: string;
  message: string;
}

// Patient summary
interface PatientSummary {
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  painSeverity: string;
  isRegisteredPatient: string;
  dateOfBirth: string;
}

// Emergency slot
interface EmergencySlot {
  id: string;
  time: string;
  available: boolean;
}
```

## Styling Classes

### Common Classes Used
```scss
// Layout
.p-8                    // Padding
.space-y-3              // Vertical spacing
.grid.grid-cols-2       // Grid layout
.flex.items-center      // Flexbox

// Form elements
.border-2.rounded-lg    // Input borders
.focus:border-red-600   // Focus state
.hover:bg-gray-50       // Hover state

// Conditional styling
[class.border-red-600]  // Selected state
[class.bg-red-50]       // Selected background
[class.opacity-50]      // Disabled state
```

## Event Handling

### Navigation Events
```typescript
// Footer component emits
(close)="onClose()"       // Close button
(previous)="onPrevious()" // Previous button
(next)="onNext()"         // Next/Complete button

// Implementation
onNext(): void {
  if (this.currentStep === this.maxSteps) {
    this.completeTriage();
  } else {
    this.currentStep++;
  }
}
```

### Booking Events
```typescript
// Result component emits
(bookSlot)="onBookSlot($event)"  // Slot ID
(close)="onClose()"              // Close button

// Implementation
onBookSlot(slotId: string): void {
  const slot = this.slots.find(s => s.id === slotId);
  if (slot?.available) {
    // Mark as booked
    slot.available = false;
    // Submit form with booking info
    this.submitForm({ ...formData, bookedSlot: slotId });
  }
}
```

## Testing Examples

### Component Testing
```typescript
// Radio question component
it('should update form control on selection', () => {
  const control = new FormControl(null);
  component.control = signal(control);
  
  const radio = fixture.debugElement.query(By.css('input[value="mild"]'));
  radio.nativeElement.click();
  
  expect(control.value).toBe('mild');
});

// Footer component
it('should disable previous button on first step', () => {
  component.currentStep = signal(1);
  fixture.detectChanges();
  
  const prevBtn = fixture.debugElement.query(By.css('button:nth-child(2)'));
  expect(prevBtn.nativeElement.disabled).toBe(true);
});
```

## Troubleshooting

### Common Issues

**Issue:** Form control not updating
```typescript
// ❌ Wrong - passing value instead of control
[control]="triageForm.value.painSeverity"

// ✅ Correct - passing form control
[control]="triageForm.controls.painSeverity"
```

**Issue:** Checkbox group not working
```typescript
// ❌ Wrong - passing wrong control
[formGroup]="triageForm"

// ✅ Correct - passing nested form group
[formGroup]="triageForm.controls.painLocation"
```

**Issue:** Options not displaying
```typescript
// ❌ Wrong - options not defined
painSeverityOptions = [];

// ✅ Correct - options properly defined
painSeverityOptions: RadioOption[] = [
  { value: 'mild', label: 'Mild' }
];
```

## Performance Tips

1. **Use trackBy in loops**
```html
@for (option of options(); track option.value) {
  <!-- content -->
}
```

2. **Avoid unnecessary re-renders**
```typescript
// Use signals for reactive values
currentStep = signal(1);

// Use computed for derived values
progress = computed(() => (this.currentStep() / 9) * 100);
```

3. **Lazy load heavy components**
```typescript
const ResultComponent = await import('./triage-result.component');
```

## Migration Checklist

- [ ] Import new child components
- [ ] Update template to use `triage-modal-simplified.component.html`
- [ ] Add option arrays to component
- [ ] Add `getPatientSummary()` method
- [ ] Test all 9 steps
- [ ] Test result display
- [ ] Test slot booking
- [ ] Run unit tests
- [ ] Update documentation

## Resources

- **Full Documentation:** `COMPONENT_REFACTORING.md`
- **Component Hierarchy:** `COMPONENT_HIERARCHY.md`
- **Summary:** `REFACTORING_SUMMARY.md`
- **Source Code:** `libs/emergency-triage/src/lib/components/`
