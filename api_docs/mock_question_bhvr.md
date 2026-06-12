# Mock Test Option Selection Behaviour

This document describes the option-selection interaction behaviour implemented in `src/screens/mock-test/MockTestScreen.tsx` for the mobile app, to be replicated in the web project.

---

## 1. Data Model

- Each question has an array of `options`. Each option has `id`, `text`, `position`, `isCorrect: boolean`, and optionally an `asset` (image).
- Derive `correctOptionIds` by filtering `options` where `isCorrect === true`, then mapping to `id` and sorting ascending.
- Derive `correctCount = correctOptionIds.length`.
- Track per-question state in a store keyed by `questionId`:
  - `selectedOptionIds: number[]` — the user's current selections for that question.
- **Critical exam-mode rule:** `isLocked` is always `false`. Mock test never reveals correctness and never locks options based on selection count. Users can change their answers freely until they submit the entire test.

---

## 2. Option Selection Logic

### 2.1 Single-Correct Questions (`correctCount <= 1`)

- Tapping an option **replaces** any existing selection.
- If the tapped option is already selected, the selection becomes empty (deselect).
- Effectively: only **one option can be selected at a time**.

```ts
const nextSelected = currentSelected.includes(optionId) ? [] : [optionId];
```

### 2.2 Multi-Correct Questions (`correctCount > 1`)

- Tapping an option **toggles** it in/out of the selection set.
- **Selection cap** = `correctCount`. The user can never select more options than there are correct answers.
- **FIFO rotation** when at cap: if the user tries to select a new option when already at cap, drop the **oldest** (first in the array) and append the new one.

```ts
const idx = currentSelected.indexOf(optionId);
let nextSelected: number[];
if (idx >= 0) {
  // Deselect if already selected
  nextSelected = currentSelected.filter((_, i) => i !== idx);
} else if (currentSelected.length < correctCount) {
  // Add if under cap
  nextSelected = [...currentSelected, optionId];
} else {
  // At cap: drop oldest (first) and append new
  nextSelected = [...currentSelected.slice(1), optionId];
}
```

---

## 3. Option Visual States

Each option card has one of five possible states, but in mock test mode only `default` and `selected` are ever shown because `isLocked` is always `false`.

Determine state with this logic:

```ts
if (!isLocked) {
  state = isSelected ? "selected" : "default";
} else {
  // Not used in mock test, but kept for completeness:
  if (isSelected && isCorrect) state = "correct";
  else if (isSelected && !isCorrect) state = "incorrect";
  else if (!isSelected && isCorrect) state = "revealCorrect";
}
```

Apply these exact styles for the **OptionCard** component:

| State | Background | Text | Label BG | Label Text | Check Border | Check BG | Icon | Icon Color | Shadow | Border |
|-------|-----------|------|----------|------------|--------------|----------|------|------------|--------|--------|
| `default` | `bg-white dark:bg-gray-900` | `font-semibold text-gray-800 dark:text-gray-100` | `bg-gray-100 dark:bg-gray-800` | `text-gray-700 dark:text-gray-200` | `border-gray-300 dark:border-gray-600` | none | none | "" | `#000` | `transparent` |
| `selected` | `bg-brand-primary` | `font-extrabold text-white` | `bg-white/20` | `text-white` | `border-white` | `bg-white` | `check-bold` | brand primary | brand primary | brand primary |
| `correct` | `bg-green-100 dark:bg-green-900/30` | `font-extrabold text-green-800 dark:text-green-100` | `bg-green-200 dark:bg-green-800` | `text-green-900 dark:text-green-100` | `border-green-500` | `bg-green-500` | `check-circle` | `#FFFFFF` | `#22C55E` | `#22C55E` |
| `incorrect` | `bg-red-100 dark:bg-red-900/30` | `font-extrabold text-red-800 dark:text-red-100` | `bg-red-200 dark:bg-red-800` | `text-red-900 dark:text-red-100` | `border-red-500` | `bg-red-500` | `close-circle` | `#FFFFFF` | `#EF4444` | `#EF4444` |
| `revealCorrect` | `bg-green-50 dark:bg-green-900/20` | `font-semibold text-green-700 dark:text-green-200` | `bg-green-100 dark:bg-green-800` | `text-green-800 dark:text-green-100` | `border-green-500` | none | `check-circle-outline` | `#22C55E` | `#000` | `#22C55E` |

Shadow/elevation values:
- `default`: shadowOpacity `0.06`, shadowRadius `10`, elevation `2`
- `selected`: shadowOpacity `0.18`, shadowRadius `14`, elevation `4`
- `correct`/`incorrect`: shadowOpacity `0.12`, shadowRadius `10`, elevation `4`

- Option labels are **A, B, C, D...** (`String.fromCharCode(65 + index)`).
- Options are sorted by `position` before rendering.
- If **all** options have image assets (`option.asset?.url`), render in a **2-column grid** (`flex-row flex-wrap`, each card `flex-basis: 47%`, `flex-grow: 0`). Otherwise render as a **vertical stack**.
- Each option card shows: a letter label badge, optional image, primary text, optional secondary (translated) text, and a circular check indicator on the right.
- Respect RTL content direction for text alignment and layout.

---

## 4. Navigation & Submission

- **Next button** is disabled when `selectedCount === 0` (no options selected for current question).
- On last question, the Next button label changes to **"Submit"** and tapping it opens the submit confirmation dialog.
- **Previous button** is disabled on the first question.
- **Question dots** (numbered circles in the bottom nav) allow jumping to any question. Dots are coloured:
  - Current question: brand primary bg, white text
  - Answered question: `#10B981` bg, white text
  - Unanswered: gray bg, gray text
- A **Submit** button in the bottom nav opens the submit dialog showing:
  - Answered count / total
  - Progress bar
  - Unanswered warning (if any unanswered remain)
  - "Continue Test" and "Submit Now" buttons
- **Timer**: countdown from `endTime`. When time reaches 0, auto-submit after a 2-second delay (show "Time's Up" overlay during the delay).
- **Back button** (Android hardware back / browser back) opens the submit confirmation dialog instead of leaving the screen.
- On submit, send `selectedOptionIds` for every answered question (deduplicated, sorted ascending), along with total `timeTakenSeconds`.

---

## 5. Exam Mode Constraints

- **No explanations** are shown.
- **No tips** are shown.
- **No flagging** is available.
- **No correctness feedback** is revealed during the test.
- **Options are never locked** — users can freely change selections on any question until the entire test is submitted.
- The question card header shows a pill: green with "Answered" text when `selectedOptionIds.length > 0`, otherwise gray with "Remaining".
