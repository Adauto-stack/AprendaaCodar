type DraftStorage = Pick<Storage, "getItem" | "setItem">;

export function lessonDraftKey(userId: string, lessonId: number) {
  return `aprendeacodar:lesson-draft:${userId}:${lessonId}`;
}

export function readCodeDraft(
  key: string,
  fallback: string,
  storage: DraftStorage = window.localStorage,
) {
  return storage.getItem(key) ?? fallback;
}

export function saveCodeDraft(
  key: string,
  code: string,
  storage: DraftStorage = window.localStorage,
) {
  storage.setItem(key, code);
}
