import { onValue, ref, get, set, remove, update } from 'firebase/database';
import { firebaseConfig, rtdb } from './firebaseConfig';
import type {
  Chapter,
  ExternalLinksSettings,
  InteractiveActivity,
  Lesson,
  PlatformNotification,
  SchoolActivity,
  SchoolProject,
  SummaryItem,
} from '../types/platform';

interface LegacyNotificationRaw {
  id?: number | string;
  title?: string;
  content?: string;
}

function extractFirstUrl(text: string): string | undefined {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : undefined;
}

export function normalizeLegacyNotification(
  raw: LegacyNotificationRaw,
  key: string,
): PlatformNotification {
  const titleText = (raw.title || 'إعلان').trim();
  const contentText = (raw.content || '').trim();
  const extractedUrl = extractFirstUrl(contentText) || extractFirstUrl(titleText);

  const combined = `${titleText} ${contentText}`;
  const targetSection = combined.includes('أدبي')
    ? 'literary'
    : combined.includes('علمي')
      ? 'scientific'
      : 'all';

  return {
    id: `legacy-${raw.id ?? key}`,
    legacyKey: key,
    title: titleText,
    body: contentText,
    type: extractedUrl ? 'new_page_link' : 'general_announcement',
    targetSection,
    publishedDate: 'إعلان حالي',
    publishedTime: '',
    linkUrl: extractedUrl,
    status: 'active',
    priority: combined.includes('هام') ? 'important' : 'normal',
    isPinned: false,
    source: 'legacy',
  };
}

function snapshotToArray<T extends { id: string }>(val: unknown): T[] {
  if (!val || typeof val !== 'object') return [];
  if (Array.isArray(val)) {
    return val
      .map((item, idx) => (item ? ({ ...item, id: item.id ?? String(idx) } as T) : null))
      .filter((x): x is T => x !== null);
  }
  return Object.entries(val as Record<string, Record<string, unknown>>)
    .filter(([, v]) => v && typeof v === 'object')
    .map(([key, item]) => ({ ...item, id: (item.id as string) || key }) as T);
}

// REST fallback to ensure legacy /notifications always load even if WebSocket is slow
export async function fetchLegacyNotificationsOnce(): Promise<PlatformNotification[]> {
  const res = await fetch(`${firebaseConfig.databaseURL}/notifications.json`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const val = (await res.json()) as unknown;
  if (!val || typeof val !== 'object') return [];
  const entries = Array.isArray(val)
    ? val.map((item, idx) => [String(idx), item] as const)
    : Object.entries(val as Record<string, LegacyNotificationRaw>);

  return entries
    .filter(([, item]) => item && typeof item === 'object')
    .map(([key, item]) => normalizeLegacyNotification(item as LegacyNotificationRaw, key));
}

export async function testPlatformReadAccess(): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/platform/notifications.json`);
    if (res.ok) {
      return { ok: true };
    }
    const body = await res.json().catch(() => ({}));
    return { ok: false, error: body?.error || `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

// Read-only subscription to legacy /notifications node (preserves existing data untouched)
export function subscribeLegacyNotifications(
  callback: (items: PlatformNotification[]) => void,
  onError?: (error: Error) => void,
) {
  const legacyRef = ref(rtdb, 'notifications');
  return onValue(
    legacyRef,
    (snapshot) => {
      const val = snapshot.val();
      if (!val || typeof val !== 'object') {
        callback([]);
        return;
      }
      const entries = Array.isArray(val)
        ? val.map((item, idx) => [String(idx), item] as const)
        : Object.entries(val as Record<string, LegacyNotificationRaw>);

      const parsed = entries
        .filter(([, item]) => item && typeof item === 'object')
        .map(([key, item]) => normalizeLegacyNotification(item as LegacyNotificationRaw, key));
      callback(parsed);
    },
    (err) => {
      if (onError) onError(err);
    },
  );
}

// Subscriptions to new /platform/* nodes
export function subscribePlatformCollection<T extends { id: string }>(
  nodeName: 'chapters' | 'lessons' | 'summaries' | 'activities' | 'schoolActivities' | 'schoolProjects' | 'notifications',
  callback: (items: T[]) => void,
  onError?: (error: Error) => void,
) {
  const nodeRef = ref(rtdb, `platform/${nodeName}`);
  return onValue(
    nodeRef,
    (snapshot) => {
      callback(snapshotToArray<T>(snapshot.val()));
    },
    (err) => {
      if (onError) onError(err);
    },
  );
}

export function subscribePlatformSettings(
  callback: (settings: Partial<ExternalLinksSettings> | null) => void,
  onError?: (error: Error) => void,
) {
  const settingsRef = ref(rtdb, 'platform/settings');
  return onValue(
    settingsRef,
    (snapshot) => {
      const val = snapshot.val();
      callback(val && typeof val === 'object' ? (val as Partial<ExternalLinksSettings>) : null);
    },
    (err) => {
      if (onError) onError(err);
    },
  );
}

// Admin verification & CRUD helpers
export async function checkIsAdminUid(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (email && email.toLowerCase() === 'jalocity0@gmail.com' && emailVerified) {
    return true;
  }
  try {
    const snap = await get(ref(rtdb, `platform/admins/${uid}`));
    return snap.exists() && snap.val() === true;
  } catch {
    return false;
  }
}

// Recursively remove undefined properties because Firebase RTDB set/update rejects undefined values
function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefinedDeep(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export async function saveChapter(chapter: Chapter) {
  await set(ref(rtdb, `platform/chapters/${chapter.id}`), stripUndefinedDeep(chapter));
}

export async function deleteChapter(chapterId: string) {
  await remove(ref(rtdb, `platform/chapters/${chapterId}`));
}

export async function saveLesson(lesson: Lesson) {
  await set(ref(rtdb, `platform/lessons/${lesson.id}`), stripUndefinedDeep(lesson));
}

export async function deleteLesson(lessonId: string) {
  await remove(ref(rtdb, `platform/lessons/${lessonId}`));
}

export async function saveSummary(summary: SummaryItem) {
  await set(ref(rtdb, `platform/summaries/${summary.id}`), stripUndefinedDeep(summary));
}

export async function deleteSummary(summaryId: string) {
  await remove(ref(rtdb, `platform/summaries/${summaryId}`));
}

export async function saveInteractiveActivity(activity: InteractiveActivity) {
  await set(ref(rtdb, `platform/activities/${activity.id}`), stripUndefinedDeep(activity));
}

export async function deleteInteractiveActivity(activityId: string) {
  await remove(ref(rtdb, `platform/activities/${activityId}`));
}

export async function saveSchoolActivity(activity: SchoolActivity) {
  await set(ref(rtdb, `platform/schoolActivities/${activity.id}`), stripUndefinedDeep(activity));
}

export async function deleteSchoolActivity(activityId: string) {
  await remove(ref(rtdb, `platform/schoolActivities/${activityId}`));
}

export async function saveSchoolProject(project: SchoolProject) {
  await set(ref(rtdb, `platform/schoolProjects/${project.id}`), stripUndefinedDeep(project));
}

export async function deleteSchoolProject(projectId: string) {
  await remove(ref(rtdb, `platform/schoolProjects/${projectId}`));
}

export async function savePlatformNotification(notification: PlatformNotification) {
  await set(
    ref(rtdb, `platform/notifications/${notification.id}`),
    stripUndefinedDeep(notification),
  );
}

export async function deletePlatformNotification(notificationId: string) {
  await remove(ref(rtdb, `platform/notifications/${notificationId}`));
}

/** Update only the two fields that exist in the original legacy notification format. */
export async function updateLegacyNotification(
  legacyKey: string,
  title: string,
  body: string,
) {
  await update(ref(rtdb, `notifications/${legacyKey}`), {
    title,
    content: body,
  });
}

/** Delete one legacy notification by its original Firebase key. */
export async function deleteLegacyNotification(legacyKey: string) {
  await remove(ref(rtdb, `notifications/${legacyKey}`));
}

export async function updatePlatformSettings(settings: Partial<ExternalLinksSettings>) {
  await update(ref(rtdb, 'platform/settings'), stripUndefinedDeep(settings));
}
