"use client";

import * as React from "react";

interface AutoSaveOptions<T> {
  /** Compared by reference: every edit must produce a new object. */
  value: T;
  /** False while the value cannot be saved (demo mode, a required field is empty). */
  enabled: boolean;
  /** Throws an Error whose message can be shown to the user. */
  save: (latest: T, lastSaved: T) => Promise<void>;
  delayMs?: number;
}

export interface AutoSaveState {
  isDirty: boolean;
  isSaving: boolean;
  savedAt: Date | null;
  error: string | null;
  /** Saves immediately. Resolves to true once nothing is left to save. */
  saveNow: () => Promise<boolean>;
}

export function useAutoSave<T>({
  value,
  enabled,
  save,
  delayMs = 1500,
}: AutoSaveOptions<T>): AutoSaveState {
  const [savedValue, setSavedValue] = React.useState(value);
  const [isSaving, setIsSaving] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);
  const [failure, setFailure] = React.useState<{ value: T; message: string } | null>(null);

  const latest = React.useRef({ value, enabled, save });
  const lastSaved = React.useRef(value);
  const inFlight = React.useRef<Promise<boolean> | null>(null);

  React.useEffect(() => {
    latest.current = { value, enabled, save };
  });

  const saveNow = React.useCallback(async (): Promise<boolean> => {
    // One request at a time, so an older version can never overwrite a newer one
    while (inFlight.current) await inFlight.current;

    const snapshot = latest.current;
    if (snapshot.value === lastSaved.current) return true;
    if (!snapshot.enabled) return false;

    async function run(): Promise<boolean> {
      setIsSaving(true);
      try {
        await snapshot.save(snapshot.value, lastSaved.current);
        lastSaved.current = snapshot.value;
        setSavedValue(snapshot.value);
        setSavedAt(new Date());
        setFailure(null);
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể lưu thay đổi.";
        setFailure({ value: snapshot.value, message });
        return false;
      } finally {
        inFlight.current = null;
        setIsSaving(false);
      }
    }

    inFlight.current = run();
    return inFlight.current;
  }, []);

  const isDirty = value !== savedValue;
  // After a failure, wait for the next edit or a manual save instead of retrying in a loop
  const hasFailed = failure !== null && failure.value === value;

  React.useEffect(() => {
    if (!enabled || !isDirty || isSaving || hasFailed) return;
    const timer = setTimeout(() => void saveNow(), delayMs);
    return () => clearTimeout(timer);
  }, [value, enabled, isDirty, isSaving, hasFailed, delayMs, saveNow]);

  // Leaving through the browser's Back button must not drop the last edits
  React.useEffect(() => () => void saveNow(), [saveNow]);

  return { isDirty, isSaving, savedAt, error: hasFailed ? failure.message : null, saveNow };
}
