# Form components (web)

| File | What it does |
|---|---|
| `file-dropzone.tsx` | `<FileDropzone files onFilesAdded onFileRemove accept maxFileSize>`: drag/drop + click, client-side accept/size validation, per-file progress bar (caller-driven, no fake upload simulation), image previews via `URL.createObjectURL`, PDF/other via a file icon, keyboard accessible (`role="button"`, Enter/Space) |
| `otp-field.tsx` | `<OtpField value onChange length>`: wraps `@/components/ui/input-otp`, forces `dir="ltr"`, normalizes pasted Persian/Arabic-Indic digits to ASCII |
| `calendar.tsx` | `<Calendar mode="single"\|"range" start end min today minSpan locale calendar labels onCommit cursorRef footer>`: custom date picker (no native `<input type=date>`, no date library). Gregorian or Solar Hijri (Jalali) months via `Intl`, the other calendar's months under each title, Saturday/Monday week start, weekend tint, range fill with hover preview, Depart/Return chips that switch the end being picked, roving focus (arrows, PageUp/PageDown), 2 months from 768px. Put it in a solid popover (`PopoverContent initialFocus={cursorRef}`). Colours use the tokens `orange navy-900/950 royal cloud steel line`; map them to the project's palette |
| `form-section.tsx` | `<FormSection title description>`: titled field group for longer forms |
| `use-multi-step-form.ts` | `useMultiStepForm({ steps, validateStep })`: step-navigation state (next/back/goTo, visited-step tracking so users can't skip ahead) — pairs with `@tanstack/react-form` + zod per step, see example below |

## Gaps (not built)
- **`phone-input`** — a correct international phone input needs a country-metadata + formatting
  library (`libphonenumber-js` or `react-phone-number-input`, ~145KB/~20KB respectively); there's
  no lightweight way to do E.164 validation and country-code selection without one, so building it
  "without a heavy dep" as scoped isn't honest. Recommendation: `react-phone-number-input` (MIT,
  wraps `libphonenumber-js`, tree-shakeable per-country metadata) when this becomes a real need —
  it composes cleanly with `AmountInput`'s `dir="ltr"` isolation pattern.

## Design decisions
- **`file-dropzone.tsx` uses native `DragEvent` handlers, not `react-dropzone`.** KokonutUI's
  `file-upload.tsx` (MIT, `sources/web/kokonutui@83eec6d`) proves native drag events are enough
  for accept/size validation + a styled dropzone; adding `react-dropzone` would mostly duplicate
  logic this component already needs for its custom multi-file progress list, for one more
  dependency with no behavior we're missing.
- **`use-multi-step-form.ts` doesn't own field state.** Multi-step forms in this product (KYC
  wizard, exchange request wizard, pricing editor) have per-step zod schemas and cross-step
  dependent fields — that belongs to `@tanstack/react-form`, not a generic kit hook. The hook only
  owns step navigation and gates `next()` on a caller-supplied `validateStep`.

## Dependencies
- `calendar.tsx`: `lucide-react` (`ChevronLeft`, `ChevronRight`) only. Source: UniTravel (2026-11-02), flight search and stays
- `lucide-react` (ISC) — `UploadCloud`, `FileIcon`, `Trash2`
- `@/components/ui/input-otp` (wraps `input-otp`, MIT) — shadcn Base UI primitive
- `@tanstack/react-form@^1` (MIT) + `zod@^4` (MIT) — for the multi-step pattern (peer deps, not imported by `use-multi-step-form.ts` itself)

## RTL notes
`OtpField` isolates with `dir="ltr"` — OTP digit order must stay fixed regardless of page
direction. `FileDropzone`'s remove button and file icon use flex order, which mirrors naturally.

## a11y notes
- `FileDropzone`'s clickable area is `role="button"` + `tabIndex`, with a visually-hidden real `<input type="file">` for native file picker behavior; validation errors render with `role="alert"`.
- `OtpField` sets `aria-label` and `inputMode="numeric"` for on-screen keyboards.

## Example: multi-step form with TanStack Form + zod
```tsx
const steps = ["identity", "documents", "review"] as const
type Step = (typeof steps)[number]

const stepSchemas: Record<Step, z.ZodType> = {
  identity: z.object({ fullName: z.string().min(1), dob: z.string() }),
  documents: z.object({ idFront: z.instanceof(File), idBack: z.instanceof(File) }),
  review: z.object({ agreed: z.literal(true) }),
}

const form = useForm({ defaultValues, validators: { onChange: stepSchemas[currentStep] } })
const wizard = useMultiStepForm<Step>({
  steps,
  validateStep: async () => {
    await form.validateAllFields("change")
    return form.state.isValid
  },
})

<Stepper steps={steps.map((s) => ({ key: s, label: t(`kyc.${s}`) }))} currentKey={wizard.currentStep} />
<FormSection title={t(`kyc.${wizard.currentStep}.title`)}>{/* form.Field(...) per step */}</FormSection>
<Button onClick={wizard.back} disabled={wizard.isFirstStep}>Back</Button>
<Button onClick={wizard.next}>{wizard.isLastStep ? "Submit" : "Next"}</Button>
```

## Source attribution
`file-dropzone.tsx`'s drag-event handling is adapted from KokonutUI's `file-upload.tsx` (MIT,
`sources/web/kokonutui@83eec6d`) — rebuilt for multiple files and caller-driven progress instead
of the upstream's internal fake-upload simulation. All other files are kit-original.
