# Option Selection Behaviour (Question Screen)

This document describes the option-selection interaction behaviour implemented in `src/screens/question-bank/QuestionScreen.tsx` and `src/components/revision/OptionList.tsx` for the mobile app, to be replicated in the web project.

---

## 1. Data Model

- Each question has an array of `options`. Each option has `id`, `text`, and `isCorrect: boolean`.
- A question may have **one or multiple** correct answers. Derive `correctOptionIds` by filtering `options` where `isCorrect === true`, then mapping to `id` and sorting ascending.
- Track per-question state:
  - `selectedOptionIds: number[]` — locally selected options for the current question.
  - `isAnswered: boolean` — whether the answer was already submitted to the server.
  - `isLocked: boolean` — computed as `correctOptionIds.length > 0 && selectedOptionIds.length >= correctOptionIds.length`.

---

## 2. Toggle Interaction

- Tapping an option toggles it **in/out** of `selectedOptionIds`.
- **Guard conditions** — ignore the tap if:
  - `isAnswered === true` (already submitted).
  - `isLocked === true` (selection is frozen).
- **Selection cap** — when adding a new option, if `correctOptionIds.length > 0 && currentSelected.length >= correctOptionIds.length`, **do not add** (prevents over-selection).
- After toggling, store the new array **sorted ascending**.

---

## 3. Auto-Lock & Auto-Reveal

- When `selectedOptionIds.length >= correctOptionIds.length` (i.e., `isLocked` becomes true), **automatically**:
  1. Fetch the question's explanation and tips.
  2. Mark explanation and tips as viewed.
  3. Open (show) the explanation panel and tips panel.
- `isLocked` also disables all option press handlers so the user cannot change selections after the cap is reached.

---

## 4. Option Visual States

Each option can be in one of five visual states. Determine state with this logic:

```ts
if (!selectedOptionIds.length) return "default";

if (answerLocked) {
  if (isSelected && isCorrect) return "correct";
  if (isSelected && !isCorrect) return "incorrect";
  if (!isSelected && isCorrect) return "revealCorrect";
  return isSelected ? "selected" : "default"; // fallback
}

return isSelected ? "selected" : "default";
```

Apply these exact styles:

| State | Border | Background | Text | Icon |
|-------|--------|------------|------|------|
| `default` | `#D1D5DB` | `#F9FAFB` | `#1F2937` | none |
| `selected` | `#1B6B4A` | `rgba(27,107,74,0.1)` | `#1B6B4A` | `radiobox-marked` |
| `correct` | `#22C55E` | `rgba(34,197,94,0.1)` | `#15d85c` | `check-circle` |
| `incorrect` | `#EF4444` | `rgba(239,68,68,0.1)` | `#dc1c1c` | `close-circle` |
| `revealCorrect` | `#22C55E` | `rgba(34,197,94,0.05)` | `#15d85c` | `check-circle-outline` |

- Option labels are **A, B, C, D...** (`String.fromCharCode(65 + index)`).
- If any option has an image asset, render options in a **2-column grid** (rows of 2). Otherwise render as a **vertical stack**.
- Respect RTL content direction for text alignment and icon margins.

---

## 5. Navigation & Submission

- `canGoNext` is true if `isAnswered === true` OR `selectedOptionIds.length > 0`.
- Pressing "Next" calls `submitCurrentAnswer()`:
  - If `isAnswered`, do nothing.
  - Otherwise submit `selectedOptionIds` (deduplicated, sorted ascending), elapsed seconds, and booleans for whether explanation/tips were viewed.
  - On success, move to the next question.
- Restarting the session clears all local state (`selectedOptionIds`, explanation visibility, tips visibility).

---

## 6. Explanation / Tips / Flag Buttons

- Below the options, show three toggle buttons: **Explanation**, **Tips** (if tips exist), and **Flag**.
- Explanation and Tips panels can be manually toggled even after auto-reveal.
- Flag is a separate API call (`flagQuestion` / `unflagQuestion`) with its own loading state.
