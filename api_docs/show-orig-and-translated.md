# Show Original and Translated Text — Implementation Guide

This document describes how the **"Show Original and Translated"** setting is implemented in this project. The setting lets users choose whether to display the original English text and its translation together (two rows) or only the translation.

---

## 1. Architecture Overview

The feature is built with four layers:

1. **Persistent Storage** (`AsyncStorage`) — stores the boolean preference across app restarts.
2. **Global State Store** (Zustand) — exposes the setting and load/set actions.
3. **App-Level Initializer** — loads the preference once when the app starts.
4. **UI Components** — read the store and render text conditionally using a shared helper.

---

## 2. Files and Their Roles

### 2.1 Storage Key Definition
**File:** `src/utils/appStorage.ts`

Define the key inside the `APP_STORAGE_KEYS` object:

```ts
const APP_STORAGE_KEYS = {
  // ... other keys
  SHOW_ORIGINAL_AND_TRANSLATION: "show_original_and_translation",
} as const;
```

### 2.2 Zustand Store
**File:** `src/store/app/showOriginalAndTranslationStore.ts`

```ts
import { create } from "zustand";
import { appStorage } from "@/utils/appStorage";

interface ShowOriginalAndTranslationState {
  showOriginalAndTranslation: boolean;
  isLoaded: boolean;
  loadPreference: () => Promise<void>;
  setShowOriginalAndTranslation: (value: boolean) => Promise<void>;
}

export const useShowOriginalAndTranslationStore = create<ShowOriginalAndTranslationState>()((set) => ({
  showOriginalAndTranslation: true,   // default value
  isLoaded: false,

  loadPreference: async () => {
    try {
      const stored = await appStorage.getItem(
        appStorage.KEYS.SHOW_ORIGINAL_AND_TRANSLATION,
      );
      set({
        showOriginalAndTranslation: stored !== null ? stored === "true" : true,
        isLoaded: true,
      });
    } catch {
      set({ isLoaded: true });
    }
  },

  setShowOriginalAndTranslation: async (value) => {
    await appStorage.setItem(
      appStorage.KEYS.SHOW_ORIGINAL_AND_TRANSLATION,
      String(value),
    );
    set({ showOriginalAndTranslation: value });
  },
}));
```

### 2.3 App-Level Initializer Hook
**File:** `src/hooks/useShowOriginalAndTranslationInit.ts`

Call this hook once at app root (e.g. inside the root layout or navigator) so the preference is restored before any screen renders:

```ts
import { useEffect } from "react";
import { useShowOriginalAndTranslationStore } from "@/store/app";

export function useShowOriginalAndTranslationInit() {
  const { isLoaded, loadPreference } = useShowOriginalAndTranslationStore();

  useEffect(() => {
    if (!isLoaded) {
      loadPreference();
    }
  }, [isLoaded, loadPreference]);
}
```

### 2.4 Settings Toggle UI
**File:** `src/screens/settings/SettingsScreen.tsx`

Import the store and wire a toggle row:

```ts
import { useShowOriginalAndTranslationStore } from "@/store/app";

const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
  (s) => s.showOriginalAndTranslation,
);
const setShowOriginalAndTranslation = useShowOriginalAndTranslationStore(
  (s) => s.setShowOriginalAndTranslation,
);
```

Render the toggle:

```tsx
<SettingSection title={t("settings.showOriginalAndTranslation")}>
  <ToggleRow
    label={t("settings.showOriginalAndTranslation")}
    value={showOriginalAndTranslation}
    onValueChange={setShowOriginalAndTranslation}
    isLast
  />
</SettingSection>
```

### 2.5 Bilingual Text Helper
**File:** `src/utils/content-utils.ts`

This is the core logic every UI component uses to decide what to show:

```ts
export function getBilingualText(
  original: string | undefined,
  translated: string,
  locale: string,
  showOriginalAndTranslation: boolean,
): { primary: string; secondary?: string } {
  const orig = (original ?? "").trim();
  const trans = translated.trim();

  // If locale is English, setting is OFF, or texts are identical → show only translated
  if (locale === "en" || !showOriginalAndTranslation || orig === trans) {
    return { primary: trans };
  }

  // Otherwise show original first, then translation
  return { primary: orig, secondary: trans };
}
```

### 2.6 Content Translation Helper
**File:** `src/utils/content-utils.ts`

Helper to extract the translated text from a `TranslationMap`:

```ts
export const getLocalizedText = (
  fallback: string | undefined,
  translations: TranslationMap | undefined,
  locale: string,
  keys: string[] = ["text"],
): string => getValue(translations?.[locale], keys) ?? fallback ?? "";
```

Where `getValue` is a simple nested-key accessor:

```ts
const getValue = (payload: unknown, keys: string[]): string | undefined => {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
};
```

---

## 3. How UI Components Consume the Setting

Every component that displays bilingual content follows the same three-step pattern:

1. **Read the setting** from the Zustand store.
2. **Get translated text** via `getLocalizedText`.
3. **Compute primary / secondary** via `getBilingualText`.
4. **Render** `primary` as the main text and `secondary` (if present) as an italic secondary row.

### 3.1 Example: Question Text in `QuestionCard`
**File:** `src/components/revision/QuestionCard.tsx`

```ts
const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
  (s) => s.showOriginalAndTranslation,
);

const translatedQuestionText = getLocalizedText(
  question.text,
  question.translations,
  contentLanguage,
  ["question", "text", "body"],
);

const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
  question.text,
  translatedQuestionText,
  contentLanguage,
  showOriginalAndTranslation,
);
```

Render:

```tsx
<Text className="text-base font-bold text-gray-900 dark:text-white">
  {questionPrimary}
</Text>
{questionSecondary && (
  <Text className="text-sm italic text-gray-500 dark:text-gray-400">
    {questionSecondary}
  </Text>
)}
```

### 3.2 Example: Options in `OptionList`
**File:** `src/components/revision/OptionList.tsx`

Options are rendered with the same pattern inside both grid and list layouts:

```ts
const { primary: optionPrimary, secondary: optionSecondary } = getBilingualText(
  option.text,
  translatedOptionText,
  contentLanguage,
  showOriginalAndTranslation,
);
```

Render:

```tsx
<View style={{ flexDirection: "column" }}>
  {optionPrimary ? (
    <Text style={{ fontSize: 12, fontWeight: "500" }}>
      {optionPrimary}
    </Text>
  ) : null}
  {optionSecondary ? (
    <Text style={{ fontSize: 11, fontStyle: "italic", opacity: 0.75 }}>
      {optionSecondary}
    </Text>
  ) : null}
</View>
```

### 3.3 Example: Explanation in `ExplanationPanel`
**File:** `src/components/revision/ExplanationPanel.tsx`

```ts
const translatedText = normalizeExplanationText(explanation, contentLanguage);
const originalText = explanation?.text ?? "";

const { primary: explanationPrimary, secondary: explanationSecondary } = getBilingualText(
  originalText,
  translatedText,
  contentLanguage,
  showOriginalAndTranslation,
);
```

Render:

```tsx
{explanationPrimary ? (
  <Text>{sanitizeHtml(explanationPrimary)}</Text>
) : null}
{explanationSecondary ? (
  <Text className="mt-2 text-xs italic text-gray-500">
    {sanitizeHtml(explanationSecondary)}
  </Text>
) : null}
```

### 3.4 Example: Mock Test Screens
**Files:**
- `src/screens/mock-test/MockTestScreen.tsx`
- `src/screens/mock-test/MockTestResultsScreen.tsx`
- `src/screens/question-bank/PracticeHistoryScreen.tsx`

These screens use the same pattern for:
- **Question text**
- **Option labels**
- **Explanation text**
- **"Your Answer" / "Correct Answer"** summary strings

For example, in `MockTestResultsScreen`:

```ts
const { primary: yourAnswerPrimary, secondary: yourAnswerSecondary } = getBilingualText(
  yourAnswerOriginal,
  yourAnswerTranslated,
  selectedLanguageCode,
  showOriginalAndTranslation,
);

const { primary: correctAnswerPrimary, secondary: correctAnswerSecondary } = getBilingualText(
  correctAnswerOriginal,
  correctAnswerTranslated,
  selectedLanguageCode,
  showOriginalAndTranslation,
);
```

---

## 4. Visual Behavior Summary

| `showOriginalAndTranslation` | `locale` | Result |
|----------------------------|----------|--------|
| `true` | not `"en"` | **Primary** = original English  
**Secondary** = translated text (italic, muted) |
| `false` | any | **Primary** = translated text only  
**Secondary** = `undefined` |
| any | `"en"` | **Primary** = English text only  
**Secondary** = `undefined` |
| any | any (same text) | **Primary** = that text only  
**Secondary** = `undefined` |

---

## 5. How to Reuse in Another Project

1. **Copy `appStorage.ts`** (or create your own `AsyncStorage` wrapper) and add `SHOW_ORIGINAL_AND_TRANSLATION`.
2. **Copy `showOriginalAndTranslationStore.ts`** and adapt the storage import path.
3. **Copy `useShowOriginalAndTranslationInit.ts`** and call it in your root component.
4. **Copy `getBilingualText` and `getLocalizedText`** into a shared utilities file.
5. **In any settings screen**, add a toggle bound to `setShowOriginalAndTranslation`.
6. **In any component that displays bilingual content**, import the store, call `getBilingualText`, and render `{primary}` plus conditional `{secondary}`.

---

## 6. Edge Cases Handled

- **English locale** — skips bilingual display because the original is already in English.
- **Identical strings** — if the original and translation are the same, only one row is shown to avoid duplication.
- **Missing original** — `getBilingualText` gracefully handles `undefined` by falling back to the translated text.
- **Storage failure** — the store catches read/write errors and falls back to the default (`true`).
- **AsyncStorage values are strings** — the store converts `"true"` / `"false"` strings back to booleans on load and serializes booleans to strings on save.
