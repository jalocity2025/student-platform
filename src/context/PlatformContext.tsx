import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_EXTERNAL_LINKS } from '../config/platformLinks';
import { FIREBASE_CONNECTION_STATUS } from '../services/firebaseConfig';
import {
  fetchLegacyNotificationsOnce,
  subscribeLegacyNotifications,
  subscribePlatformCollection,
  subscribePlatformSettings,
  testPlatformReadAccess,
} from '../services/databaseService';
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

interface PlatformContextValue {
  isFirebaseConnected: boolean;
  isLoading: boolean;
  platformRulesReady: boolean;
  dbError: string | null;
  recheckPlatformRules: () => Promise<boolean>;
  externalLinks: ExternalLinksSettings;
  chapters: Chapter[];
  lessons: Lesson[];
  summaries: SummaryItem[];
  activities: InteractiveActivity[];
  schoolActivities: SchoolActivity[];
  schoolProjects: SchoolProject[];
  notifications: PlatformNotification[];
  readNotificationIds: string[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

const READ_NOTIF_STORAGE_KEY = 'it-platform-read-notifications';

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [summaries, setSummaries] = useState<SummaryItem[]>([]);
  const [activities, setActivities] = useState<InteractiveActivity[]>([]);
  const [schoolActivities, setSchoolActivities] = useState<SchoolActivity[]>([]);
  const [schoolProjects, setSchoolProjects] = useState<SchoolProject[]>([]);
  const [platformNotifications, setPlatformNotifications] = useState<PlatformNotification[]>([]);
  const [legacyNotifications, setLegacyNotifications] = useState<PlatformNotification[]>([]);
  const [externalLinks, setExternalLinks] = useState<ExternalLinksSettings>(DEFAULT_EXTERNAL_LINKS);
  const [isLoading, setIsLoading] = useState(true);
  const [platformRulesReady, setPlatformRulesReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(READ_NOTIF_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const recheckPlatformRules = async (): Promise<boolean> => {
    const check = await testPlatformReadAccess();
    setPlatformRulesReady(check.ok);
    if (!check.ok && check.error) {
      setDbError(check.error);
    } else {
      setDbError(null);
    }
    return check.ok;
  };

  useEffect(() => {
    let active = true;

    // Immediate REST fetch so legacy /notifications always display rapidly
    fetchLegacyNotificationsOnce()
      .then((items) => {
        if (active && items.length > 0) {
          setLegacyNotifications(items);
          setIsLoading(false);
        }
      })
      .catch(() => {});

    testPlatformReadAccess().then((check) => {
      if (active) {
        setPlatformRulesReady(check.ok);
      }
    });

    const handlePlatformErr = (err: Error) => {
      if (active) {
        setDbError(err.message);
        setPlatformRulesReady(false);
      }
    };

    const unsubLegacy = subscribeLegacyNotifications(
      (items) => {
        if (active) {
          setLegacyNotifications(items);
          setIsLoading(false);
        }
      },
      (err) => {
        if (active) {
          setDbError(err.message);
          setIsLoading(false);
        }
      },
    );

    const unsubPlatformNotif = subscribePlatformCollection<PlatformNotification>(
      'notifications',
      (items) => {
        if (active) {
          setPlatformNotifications(items);
          setPlatformRulesReady(true);
        }
      },
      handlePlatformErr,
    );
    const unsubChapters = subscribePlatformCollection<Chapter>(
      'chapters',
      setChapters,
      handlePlatformErr,
    );
    const unsubLessons = subscribePlatformCollection<Lesson>(
      'lessons',
      setLessons,
      handlePlatformErr,
    );
    const unsubSummaries = subscribePlatformCollection<SummaryItem>(
      'summaries',
      setSummaries,
      handlePlatformErr,
    );
    const unsubActivities = subscribePlatformCollection<InteractiveActivity>(
      'activities',
      setActivities,
      handlePlatformErr,
    );
    const unsubSchool = subscribePlatformCollection<SchoolActivity>(
      'schoolActivities',
      setSchoolActivities,
      handlePlatformErr,
    );
    const unsubSchoolProjects = subscribePlatformCollection<SchoolProject>(
      'schoolProjects',
      setSchoolProjects,
      handlePlatformErr,
    );
    const unsubSettings = subscribePlatformSettings((remote) => {
      if (remote) {
        setExternalLinks((prev) => ({
          ...prev,
          ...remote,
        }));
      }
    }, handlePlatformErr);

    return () => {
      active = false;
      unsubLegacy();
      unsubPlatformNotif();
      unsubChapters();
      unsubLessons();
      unsubSummaries();
      unsubActivities();
      unsubSchool();
      unsubSchoolProjects();
      unsubSettings();
    };
  }, []);

  const notifications = useMemo(() => {
    return [...platformNotifications, ...legacyNotifications];
  }, [platformNotifications, legacyNotifications]);

  const markNotificationAsRead = (id: string) => {
    setReadNotificationIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      window.localStorage.setItem(READ_NOTIF_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const markAllNotificationsAsRead = () => {
    const allIds = notifications.filter((n) => n.status === 'active').map((n) => n.id);
    setReadNotificationIds(allIds);
    window.localStorage.setItem(READ_NOTIF_STORAGE_KEY, JSON.stringify(allIds));
  };

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter(
      (n) => n.status === 'active' && !readNotificationIds.includes(n.id),
    ).length;
  }, [notifications, readNotificationIds]);

  const value: PlatformContextValue = {
    isFirebaseConnected: FIREBASE_CONNECTION_STATUS.isConfigured,
    isLoading,
    platformRulesReady,
    dbError,
    recheckPlatformRules,
    externalLinks,
    chapters,
    lessons,
    summaries,
    activities,
    schoolActivities,
    schoolProjects,
    notifications,
    readNotificationIds,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return ctx;
}
