import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  FileText,
  Layers,
  Link2,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Save,
  Eye,
  EyeOff,
  Pin,
  Archive,
  Pencil,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  deleteChapter,
  deleteInteractiveActivity,
  deleteLegacyNotification,
  deleteLesson,
  deletePlatformNotification,
  deleteSchoolActivity,
  deleteSummary,
  saveChapter,
  saveInteractiveActivity,
  saveLesson,
  savePlatformNotification,
  saveSchoolActivity,
  saveSchoolProject,
  deleteSchoolProject,
  saveSummary,
  updateLegacyNotification,
  updatePlatformSettings,
} from '../services/databaseService';
import {
  NOTIFICATION_TYPE_LABELS,
  SCHOOL_ACTIVITY_CATEGORY_LABELS,
} from '../config/platformLinks';
import type {
  ActivityQuestion,
  ActivityQuestionType,
  Chapter,
  InteractiveActivity,
  Lesson,
  NotificationPriority,
  NotificationTarget,
  NotificationType,
  PlatformNotification,
  SchoolActivity,
  SchoolActivityCategory,
  SchoolProject,
  SchoolProjectFormat,
  SummaryItem,
  SummaryResourceType,
  TrackId,
} from '../types/platform';

type AdminTab =
  | 'overview'
  | 'chapters'
  | 'lessons'
  | 'summaries'
  | 'activities'
  | 'notifications'
  | 'school'
  | 'links';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function TeacherDashboard({ initialTab = 'overview' }: { initialTab?: AdminTab }) {
  const {
    chapters,
    lessons,
    summaries,
    activities,
    schoolActivities,
    schoolProjects,
    notifications,
    externalLinks,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
  };

  const fail = (err: unknown) => {
    setStatusMessage(null);
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('permission_denied') || msg.toLowerCase().includes('permission denied')) {
      setErrorMessage(
        'تم رفض الكتابة من قواعد أمان Firebase (PERMISSION_DENIED). يرجى التأكد من أن قواعد الأمان في Firebase Console تسمح بالكتابة لحسابك في /platform.',
      );
      return;
    }
    setErrorMessage(msg || 'حدث خطأ أثناء الحفظ في قاعدة البيانات.');
  };

  // --- Chapters Form State ---
  const [chapterTrack, setChapterTrack] = useState<TrackId>('scientific');
  const [chapterOrder, setChapterOrder] = useState(1);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterDesc, setChapterDesc] = useState('');

  // --- Lessons Form State ---
  const [lessonTrack, setLessonTrack] = useState<TrackId>('scientific');
  const [lessonChapterId, setLessonChapterId] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonInfographicImages, setLessonInfographicImages] = useState('');
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonFileTitle, setLessonFileTitle] = useState('');
  const [lessonFileUrl, setLessonFileUrl] = useState('');

  // --- Summaries Form State ---
  const [sumTrack, setSumTrack] = useState<TrackId>('scientific');
  const [sumChapterId, setSumChapterId] = useState('');
  const [sumResourceType, setSumResourceType] = useState<SummaryResourceType>('summary');
  const [sumTitle, setSumTitle] = useState('');
  const [sumDesc, setSumDesc] = useState('');
  const [sumFileUrl, setSumFileUrl] = useState('');
  const [editingSummaryId, setEditingSummaryId] = useState<string | null>(null);

  // --- Interactive Activity Form State ---
  const [actTrack, setActTrack] = useState<TrackId>('scientific');
  const [actChapterId, setActChapterId] = useState('');
  const [actLessonId, setActLessonId] = useState('');
  const [actTitle, setActTitle] = useState('');
  const [actDesc, setActDesc] = useState('');
  const [actQuestions, setActQuestions] = useState<ActivityQuestion[]>([]);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [qType, setQType] = useState<ActivityQuestionType>('mcq');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptionsRaw, setQOptionsRaw] = useState('');
  const [qCorrect, setQCorrect] = useState('');
  const [qBack, setQBack] = useState('');
  const [qFeedback, setQFeedback] = useState('');

  // --- Notifications Form State ---
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifType, setNotifType] = useState<NotificationType>('general_announcement');
  const [notifTarget, setNotifTarget] = useState<NotificationTarget>('all');
  const [notifPriority, setNotifPriority] = useState<NotificationPriority>('normal');
  const [notifPinned, setNotifPinned] = useState(false);
  const [notifLink, setNotifLink] = useState('');
  const [notifActionDate, setNotifActionDate] = useState('');
  const [notifExpiresAt, setNotifExpiresAt] = useState('');
  const [editingNotifId, setEditingNotifId] = useState<string | null>(null);
  const [editingLegacyKey, setEditingLegacyKey] = useState<string | null>(null);

  // --- School Activity Form State ---
  const [schTitle, setSchTitle] = useState('');
  const [schCat, setSchCat] = useState<SchoolActivityCategory>('technical');
  const [schDate, setSchDate] = useState('');
  const [schDesc, setSchDesc] = useState('');
  const [schImage, setSchImage] = useState('');
  const [editingSchoolActivityId, setEditingSchoolActivityId] = useState<string | null>(null);

  // --- Paper-based School Projects Form State ---
  const [projectTrack, setProjectTrack] = useState<TrackId>('scientific');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectInstructions, setProjectInstructions] = useState('');
  const [projectFormat, setProjectFormat] = useState<SchoolProjectFormat>('text');
  const [projectCode, setProjectCode] = useState('');
  const [projectImageUrl, setProjectImageUrl] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // --- External Links Form State ---
  const [linksForm, setLinksForm] = useState(externalLinks);

  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Chapter = {
        id: makeId('ch'),
        sectionId: chapterTrack,
        order: Number(chapterOrder) || 1,
        title: chapterTitle.trim(),
        description: chapterDesc.trim(),
        isPublished: true,
      };
      await saveChapter(payload);
      setChapterTitle('');
      setChapterDesc('');
      notify('تمت إضافة الفصل بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const resetLessonForm = () => {
    setEditingLessonId(null);
    setLessonTrack('scientific');
    setLessonChapterId('');
    setLessonOrder(1);
    setLessonTitle('');
    setLessonContent('');
    setLessonSummary('');
    setLessonVideoUrl('');
    setLessonInfographicImages('');
    setLessonFileTitle('');
    setLessonFileUrl('');
  };

  const beginEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setLessonTrack(lesson.sectionId);
    setLessonChapterId(lesson.chapterId);
    setLessonOrder(lesson.order);
    setLessonTitle(lesson.title);
    setLessonContent(lesson.content || '');
    setLessonSummary(lesson.summaryText || '');
    setLessonVideoUrl(lesson.videoUrl || '');
    setLessonInfographicImages((lesson.infographicImages || []).join('\n'));
    setLessonFileTitle(lesson.attachments?.[0]?.title || '');
    setLessonFileUrl(lesson.attachments?.[0]?.url || '');
    setStatusMessage(`أنت تعدّل الدرس «${lesson.title}». احفظ التغييرات أو ألغِ التعديل.`);
    setErrorMessage(null);
    document.getElementById('lesson-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const existing = editingLessonId ? lessons.find((item) => item.id === editingLessonId) : undefined;
      if (editingLessonId && !existing) {
        throw new Error('تعذر العثور على الدرس المطلوب تعديله. حدّث الصفحة وحاول مجدداً.');
      }
      const imagePaths = lessonInfographicImages
        .split(/\r?\n/)
        .map((path) => path.trim())
        .filter(Boolean);
      const payload: Lesson = {
        id: existing?.id || makeId('ls'),
        sectionId: lessonTrack,
        chapterId: lessonChapterId,
        order: Number(lessonOrder) || 1,
        title: lessonTitle.trim(),
        content: lessonContent.trim(),
        summaryText: lessonSummary.trim() || undefined,
        videoUrl: lessonVideoUrl.trim() || undefined,
        infographicImages: imagePaths.length ? imagePaths : undefined,
        activityId: existing?.activityId,
        attachments: lessonFileUrl.trim()
          ? [
              { title: lessonFileTitle.trim() || 'ملف الدرس', url: lessonFileUrl.trim(), type: 'pdf' },
              ...(existing?.attachments?.slice(1) || []),
            ]
          : existing?.attachments,
        isPublished: existing?.isPublished ?? true,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      await saveLesson(payload);
      resetLessonForm();
      notify(existing ? 'تم تعديل الدرس وحفظ الفيديو والصور والمحتوى.' : 'تم حفظ الدرس بنجاح.');
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (lesson: Lesson) => {
    const confirmed = window.confirm(`هل تريد حذف الدرس «${lesson.title}» نهائياً؟`);
    if (!confirmed) return;
    try {
      await deleteLesson(lesson.id);
      if (editingLessonId === lesson.id) resetLessonForm();
      notify('تم حذف الدرس بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleCopyLessonLink = async (lesson: Lesson) => {
    const lessonUrl = `${window.location.origin}${window.location.pathname}?lesson=${encodeURIComponent(lesson.id)}`;
    try {
      await navigator.clipboard.writeText(lessonUrl);
      notify(`تم نسخ رابط الدرس «${lesson.title}».`);
    } catch {
      notify(`رابط الدرس: ${lessonUrl}`);
    }
  };

  const resetSummaryForm = () => {
    setEditingSummaryId(null);
    setSumTrack('scientific');
    setSumChapterId('');
    setSumResourceType('summary');
    setSumTitle('');
    setSumDesc('');
    setSumFileUrl('');
  };

  const handleSaveSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const existing = editingSummaryId
        ? summaries.find((item) => item.id === editingSummaryId)
        : undefined;
      if (editingSummaryId && !existing) {
        throw new Error('تعذر العثور على المورد المطلوب تعديله. حدّث الصفحة وحاول مجدداً.');
      }
      const payload: SummaryItem = {
        id: existing?.id || makeId('sum'),
        sectionId: sumTrack,
        chapterId: sumChapterId || undefined,
        resourceType: sumResourceType,
        title: sumTitle.trim(),
        description: sumDesc.trim(),
        fileUrl: sumFileUrl.trim() || undefined,
        isPublished: existing?.isPublished ?? true,
        createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10),
      };
      await saveSummary(payload);
      resetSummaryForm();
      notify(existing ? 'تم تعديل المورد التعليمي وحفظ التغييرات.' : 'تم نشر المورد في مكتبة القسم بنجاح.');
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const beginEditSummary = (item: SummaryItem) => {
    setEditingSummaryId(item.id);
    setSumTrack(item.sectionId);
    setSumChapterId(item.chapterId || '');
    setSumResourceType(item.resourceType || 'summary');
    setSumTitle(item.title || '');
    setSumDesc(item.description || '');
    setSumFileUrl(item.fileUrl || '');
    setStatusMessage(`أنت تعدّل المورد «${item.title}». احفظ التغييرات أو ألغِ التعديل.`);
    setErrorMessage(null);
    document.getElementById('summary-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteSummary = async (item: SummaryItem) => {
    const confirmed = window.confirm(`هل تريد حذف «${item.title}» من مكتبة الطلاب نهائياً؟`);
    if (!confirmed) return;
    try {
      await deleteSummary(item.id);
      if (editingSummaryId === item.id) resetSummaryForm();
      notify('تم حذف المورد التعليمي بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleAddQuestionToDraft = () => {
    if (!qPrompt.trim()) return;
    const base: ActivityQuestion = {
      id: makeId('q'),
      type: qType,
      prompt: qPrompt.trim(),
      feedback: qFeedback.trim() || undefined,
    };

    if (qType === 'mcq') {
      base.options = qOptionsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      base.correctAnswer = qCorrect.trim();
    } else if (qType === 'true_false') {
      base.correctAnswer = qCorrect === 'خطأ' ? 'خطأ' : 'صح';
    } else if (qType === 'fill_blank') {
      base.correctAnswer = qCorrect.trim();
    } else if (qType === 'ordering') {
      base.itemsToOrder = qOptionsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (qType === 'matching') {
      base.pairs = qOptionsRaw
        .split('\n')
        .map((line) => line.split('::').map((s) => s.trim()))
        .filter((parts) => parts.length >= 2 && parts[0] && parts[1])
        .map((parts, idx) => ({ id: `p-${idx}`, prompt: parts[0], match: parts[1] }));
    } else if (qType === 'flashcard') {
      base.flashcardBack = qBack.trim();
    }

    setActQuestions((prev) => [...prev, base]);
    setQPrompt('');
    setQOptionsRaw('');
    setQCorrect('');
    setQBack('');
    setQFeedback('');
  };

  const resetActivityForm = () => {
    setEditingActivityId(null);
    setActTrack('scientific');
    setActChapterId('');
    setActLessonId('');
    setActTitle('');
    setActDesc('');
    setActQuestions([]);
    setQPrompt('');
    setQOptionsRaw('');
    setQCorrect('');
    setQBack('');
    setQFeedback('');
  };

  const beginEditActivity = (activity: InteractiveActivity) => {
    setEditingActivityId(activity.id);
    setActTrack(activity.sectionId);
    setActChapterId(activity.chapterId || '');
    setActLessonId(activity.lessonId || '');
    setActTitle(activity.title);
    setActDesc(activity.description || '');
    setActQuestions(activity.questions.map((q) => ({ ...q })));
    setStatusMessage(`أنت تعدّل التطبيق «${activity.title}». احفظ التعديلات أو ألغِ التعديل.`);
    setErrorMessage(null);
    document.getElementById('activity-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteActivity = async (activity: InteractiveActivity) => {
    const confirmed = window.confirm(`حذف هذا التطبيق نهائياً؟\n«${activity.title}»\nلا يمكن التراجع عن الحذف.`);
    if (!confirmed) return;
    try {
      await deleteInteractiveActivity(activity.id);
      if (editingActivityId === activity.id) resetActivityForm();
      notify('تم حذف التطبيق بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actQuestions.length === 0) {
      setErrorMessage('أضف سؤالاً واحداً على الأقل قبل حفظ النشاط التفاعلي.');
      return;
    }
    try {
      const wasEditing = Boolean(editingActivityId);
      const payload: InteractiveActivity = {
        id: editingActivityId || makeId('act'),
        sectionId: actTrack,
        chapterId: actChapterId,
        lessonId: actLessonId || undefined,
        title: actTitle.trim(),
        description: actDesc.trim(),
        questions: actQuestions,
        isPublished: true,
      };
      await saveInteractiveActivity(payload);
      resetActivityForm();
      notify(wasEditing ? 'تم حفظ تعديلات التطبيق بنجاح.' : 'تم نشر النشاط التفاعلي بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      if (editingLegacyKey) {
        await updateLegacyNotification(editingLegacyKey, notifTitle.trim(), notifBody.trim());
        setEditingLegacyKey(null);
        setNotifTitle('');
        setNotifBody('');
        notify('تم تعديل الإعلان القديم بنجاح.');
        return;
      }

      const now = new Date();
      const existing = editingNotifId
        ? notifications.find((item) => item.id === editingNotifId && item.source !== 'legacy')
        : undefined;
      if (editingNotifId && !existing) {
        throw new Error('تعذر العثور على الإشعار المطلوب تعديله. أعد تحميل الصفحة وحاول مجدداً.');
      }
      const payload: PlatformNotification = {
        id: existing?.id || makeId('notif'),
        title: notifTitle.trim(),
        body: notifBody.trim(),
        type: notifType,
        targetSection: notifTarget,
        publishedDate: existing?.publishedDate || now.toISOString().slice(0, 10),
        publishedTime: existing?.publishedTime || now.toTimeString().slice(0, 5),
        actionDate: notifActionDate || undefined,
        expiresAt: notifExpiresAt || undefined,
        linkUrl: notifLink.trim() || undefined,
        status: existing?.status || 'active',
        priority: notifPriority,
        isPinned: notifPinned,
        source: 'platform',
      };
      await savePlatformNotification(payload);
      setEditingNotifId(null);
      setNotifTitle('');
      setNotifBody('');
      setNotifType('general_announcement');
      setNotifTarget('all');
      setNotifPriority('normal');
      setNotifLink('');
      setNotifActionDate('');
      setNotifExpiresAt('');
      setNotifPinned(false);
      notify(existing ? 'تم تعديل الإشعار وحفظ التغييرات.' : 'تم نشر الإشعار بنجاح وحفظه في قاعدة البيانات!');
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const beginEditNotification = (notification: PlatformNotification) => {
    setEditingLegacyKey(null);
    setEditingNotifId(notification.id);
    setNotifTitle(notification.title);
    setNotifBody(notification.body);
    setNotifType(notification.type);
    setNotifTarget(notification.targetSection);
    setNotifPriority(notification.priority);
    setNotifPinned(notification.isPinned);
    setNotifLink(notification.linkUrl || '');
    setNotifActionDate(notification.actionDate || '');
    setNotifExpiresAt(notification.expiresAt || '');
    setStatusMessage('أنت تعدّل إشعاراً منشوراً. احفظ التغييرات أو ألغِ التعديل.');
    setErrorMessage(null);
    document.getElementById('notification-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const beginEditLegacyNotification = (notification: PlatformNotification) => {
    if (!notification.legacyKey) {
      setErrorMessage('تعذر تحديد سجل الإعلان القديم في قاعدة البيانات.');
      return;
    }
    setEditingNotifId(null);
    setEditingLegacyKey(notification.legacyKey);
    setNotifTitle(notification.title);
    setNotifBody(notification.body);
    setStatusMessage('تعديل إعلان قديم: يمكن تعديل العنوان والنص فقط، مع الحفاظ على بنية السجل الأصلي.');
    setErrorMessage(null);
    document.getElementById('notification-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cancelNotificationEdit = () => {
    setEditingNotifId(null);
    setEditingLegacyKey(null);
    setNotifTitle('');
    setNotifBody('');
    setNotifType('general_announcement');
    setNotifTarget('all');
    setNotifPriority('normal');
    setNotifPinned(false);
    setNotifLink('');
    setNotifActionDate('');
    setNotifExpiresAt('');
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleDeleteNotification = async (notification: PlatformNotification) => {
    const confirmed = window.confirm(`هل تريد حذف الإشعار «${notification.title}» نهائياً؟ لا يمكن التراجع عن الحذف.`);
    if (!confirmed) return;
    try {
      if (notification.source === 'legacy' && notification.legacyKey) {
        await deleteLegacyNotification(notification.legacyKey);
      } else if (notification.source === 'legacy') {
        throw new Error('تعذر تحديد مفتاح الإعلان القديم في Firebase؛ لم يتم حذفه.');
      } else {
        await deletePlatformNotification(notification.id);
      }
      if (editingNotifId === notification.id || editingLegacyKey === notification.legacyKey) {
        cancelNotificationEdit();
      }
      notify('تم حذف الإشعار بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleToggleNotificationArchive = async (notification: PlatformNotification) => {
    try {
      await savePlatformNotification({
        ...notification,
        status: notification.status === 'active' ? 'archived' : 'active',
      });
      notify(notification.status === 'active' ? 'تم أرشفة الإشعار.' : 'تمت إعادة الإشعار إلى القائمة الحالية.');
    } catch (err) {
      fail(err);
    }
  };

  const handleToggleNotificationPin = async (notification: PlatformNotification) => {
    try {
      await savePlatformNotification({ ...notification, isPinned: !notification.isPinned });
      notify(notification.isPinned ? 'تم إلغاء تثبيت الإشعار.' : 'تم تثبيت الإشعار.');
    } catch (err) {
      fail(err);
    }
  };

  const resetSchoolActivityForm = () => {
    setEditingSchoolActivityId(null);
    setSchTitle('');
    setSchCat('technical');
    setSchDate('');
    setSchDesc('');
    setSchImage('');
  };

  const beginEditSchoolActivity = (activity: SchoolActivity) => {
    setEditingSchoolActivityId(activity.id);
    setSchTitle(activity.title);
    setSchCat(activity.category);
    setSchDate(activity.date || '');
    setSchDesc(activity.shortDescription || '');
    setSchImage(activity.coverImageUrl || '');
    setStatusMessage(`أنت تعدّل «${activity.title}». احفظ التعديلات أو ألغِ التعديل.`);
    setErrorMessage(null);
    document.getElementById('school-activity-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteSchoolActivity = async (activity: SchoolActivity) => {
    const confirmed = window.confirm(`حذف هذا التطبيق نهائياً؟\n«${activity.title}»\nلا يمكن التراجع عن الحذف.`);
    if (!confirmed) return;
    try {
      await deleteSchoolActivity(activity.id);
      if (editingSchoolActivityId === activity.id) resetSchoolActivityForm();
      notify('تم الحذف بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveSchoolActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const wasEditing = Boolean(editingSchoolActivityId);
      const existing = schoolActivities.find((item) => item.id === editingSchoolActivityId);
      const payload: SchoolActivity = {
        ...(existing || {}),
        id: editingSchoolActivityId || makeId('sch'),
        title: schTitle.trim(),
        category: schCat,
        date: schDate || new Date().toISOString().slice(0, 10),
        shortDescription: schDesc.trim(),
        coverImageUrl: schImage.trim() || undefined,
        isPublished: true,
      };
      await saveSchoolActivity(payload);
      resetSchoolActivityForm();
      notify(wasEditing ? 'تم حفظ التعديلات بنجاح.' : 'تمت إضافة النشاط المدرسي بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const resetSchoolProjectForm = () => {
    setEditingProjectId(null);
    setProjectTrack('scientific');
    setProjectTitle('');
    setProjectInstructions('');
    setProjectFormat('text');
    setProjectCode('');
    setProjectImageUrl('');
  };

  const beginEditSchoolProject = (project: SchoolProject) => {
    setEditingProjectId(project.id);
    setProjectTrack(project.sectionId);
    setProjectTitle(project.title);
    setProjectInstructions(project.instructions || '');
    setProjectFormat(project.format);
    setProjectCode(project.vb6Code || '');
    setProjectImageUrl(project.imageUrl || '');
    document.getElementById('school-project-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveSchoolProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (projectFormat === 'image' && !projectImageUrl.trim()) {
      setErrorMessage('أدخل رابط الصورة قبل النشر.');
      setStatusMessage(null);
      return;
    }
    if (projectFormat === 'vb6' && !projectCode.trim()) {
      setErrorMessage('أدخل كود VB6 المطلوب عرضه مع نص المشروع.');
      setStatusMessage(null);
      return;
    }

    try {
      const wasEditing = Boolean(editingProjectId);
      const existing = schoolProjects.find((item) => item.id === editingProjectId);
      const payload: SchoolProject = {
        id: editingProjectId || makeId('project'),
        sectionId: projectTrack,
        title: projectTitle.trim(),
        instructions: projectInstructions.trim() || undefined,
        format: projectFormat,
        vb6Code: projectFormat === 'vb6' ? projectCode.trim() : undefined,
        imageUrl: projectFormat === 'image' ? projectImageUrl.trim() : undefined,
        isPublished: true,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      await saveSchoolProject(payload);
      resetSchoolProjectForm();
      notify(wasEditing ? 'تم تحديث المشروع بنجاح.' : 'تم نشر المشروع أو التكليف بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteSchoolProject = async (project: SchoolProject) => {
    const confirmed = window.confirm(`حذف هذا التطبيق نهائياً؟\n«${project.title}»\nلا يمكن التراجع عن الحذف.`);
    if (!confirmed) return;
    try {
      await deleteSchoolProject(project.id);
      if (editingProjectId === project.id) resetSchoolProjectForm();
      notify('تم حذف المشروع بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveExternalLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePlatformSettings(linksForm);
      notify('تم تحديث روابط التطبيقات والصفحات ومذكرة الأسئلة بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const platformNotifs = notifications.filter((n) => n.source !== 'legacy');
  const legacyNotifs = notifications.filter((n) => n.source === 'legacy');

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'ملخص اللوحة' },
    { id: 'chapters', label: 'الفصول' },
    { id: 'lessons', label: 'الدروس' },
    { id: 'summaries', label: 'الملخصات والملفات' },
    { id: 'activities', label: 'الأنشطة التفاعلية' },
    { id: 'notifications', label: 'الإشعارات والروابط' },
    { id: 'school', label: 'المشاريع والتكليفات' },
    { id: 'links', label: 'إدارة روابط التطبيقات' },
  ];

  return (
    <div className="space-y-6">
      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0F2942] dark:bg-sky-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-sm font-semibold text-rose-800 dark:text-rose-200">
          {errorMessage}
        </div>
      )}

      {/* Overview Stats */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'الفصول', count: chapters.length, icon: Layers },
            { label: 'الدروس', count: lessons.length, icon: BookOpen },
            { label: 'الملخصات', count: summaries.length, icon: FileText },
            { label: 'الأنشطة التفاعلية', count: activities.length, icon: Sparkles },
            { label: 'الإشعارات', count: notifications.length, icon: Bell },
            { label: 'المشاريع والتكليفات', count: schoolProjects.length, icon: Trophy },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{stat.label}</span>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {stat.count}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chapters Management */}
      {activeTab === 'chapters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveChapter}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 self-start"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              إضافة فصل دراسي جديد
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">القسم</label>
                <select
                  value={chapterTrack}
                  onChange={(e) => setChapterTrack(e.target.value as TrackId)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="scientific">القسم العلمي</option>
                  <option value="literary">القسم الأدبي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الترتيب</label>
                <input
                  type="number"
                  min={1}
                  value={chapterOrder}
                  onChange={(e) => setChapterOrder(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">عنوان الفصل</label>
              <input
                type="text"
                required
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">وصف مختصر</label>
              <textarea
                rows={3}
                value={chapterDesc}
                onChange={(e) => setChapterDesc(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>حفظ الفصل</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {chapters.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-500">
                لا توجد فصول مضافة بعد.
              </div>
            ) : (
              chapters.map((ch) => {
                const linkedLessons = lessons.filter((l) => l.chapterId === ch.id);
                return (
                  <div
                    key={ch.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {ch.sectionId === 'scientific' ? 'العلمي' : 'الأدبي'} · الفصل {ch.order} ·{' '}
                        {linkedLessons.length} دروس
                      </div>
                      <div className="font-display font-bold text-slate-900 dark:text-white">
                        {ch.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (linkedLessons.length > 0) {
                          setErrorMessage(
                            `تنبيه: هذا الفصل مرتبط به ${linkedLessons.length} دروس. احذف الدروس أولاً أو انقلها قبل حذف الفصل.`,
                          );
                          return;
                        }
                        await deleteChapter(ch.id);
                        notify('تم حذف الفصل.');
                      }}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label={`حذف ${ch.title}`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Lessons Management */}
      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            id="lesson-editor"
            onSubmit={handleSaveLesson}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingLessonId ? 'تعديل الدرس ومحتواه المرئي' : 'إضافة درس جديد'}
              </h3>
              {editingLessonId && (
                <button type="button" onClick={resetLessonForm} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white">
                  <X className="h-4 w-4" /> إلغاء التعديل
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">القسم</label>
                <select
                  value={lessonTrack}
                  onChange={(e) => {
                    setLessonTrack(e.target.value as TrackId);
                    setLessonChapterId('');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="scientific">العلمي</option>
                  <option value="literary">الأدبي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الفصل</label>
                <select
                  required
                  value={lessonChapterId}
                  onChange={(e) => setLessonChapterId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="">اختر الفصل...</option>
                  {chapters
                    .filter((c) => c.sectionId === lessonTrack)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">رقم الدرس</label>
                <input
                  type="number"
                  min={1}
                  value={lessonOrder}
                  onChange={(e) => setLessonOrder(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">عنوان الدرس</label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">شرح الدرس</label>
              <textarea
                rows={4}
                required
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ملخص الدرس (اختياري)</label>
              <textarea
                rows={8}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                className="w-full min-h-[220px] px-3 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base leading-8"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">رابط فيديو الدرس (اختياري)</label>
              <input
                type="url"
                dir="ltr"
                value={lessonVideoUrl}
                onChange={(e) => setLessonVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">الصق رابط فيديو YouTube عادي أو Shorts أو رابط قائمة تشغيل. سيظهر مشغل الفيديو داخل صفحة الدرس.</p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900 dark:bg-sky-950/20 space-y-2">
              <label className="block text-sm font-bold text-slate-900 dark:text-white">صور وإنفوجرافات الدرس</label>
              <textarea
                rows={3}
                dir="ltr"
                value={lessonInfographicImages}
                onChange={(e) => setLessonInfographicImages(e.target.value)}
                placeholder={'images/lessons/lesson-image-01.webp\nimages/lessons/lesson-image-02.webp'}
                className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">ارفع الصور أولاً إلى مجلد <b dir="ltr">public/images/lessons/</b> في GitHub. بعد النشر، ضع مسار كل صورة في سطر مستقل هنا، مثل <b dir="ltr">images/lessons/lesson-image-01.webp</b>. ستظهر الصور كاملة داخل الدرس مع زر تنزيل.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={lessonFileTitle}
                onChange={(e) => setLessonFileTitle(e.target.value)}
                placeholder="اسم الملف المرفق (اختياري)"
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <input
                type="url"
                dir="ltr"
                value={lessonFileUrl}
                onChange={(e) => setLessonFileUrl(e.target.value)}
                placeholder="رابط PDF أو الملف"
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'جارٍ الحفظ...' : editingLessonId ? 'حفظ تعديلات الدرس' : 'نشر الدرس'}</span>
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            {lessons.map((l) => (
              <div
                key={l.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {l.sectionId === 'scientific' ? 'العلمي' : 'الأدبي'} · درس {l.order} ·{' '}
                    {l.isPublished ? 'منشور' : 'مخفي'}
                  </div>
                  <div className="font-display font-bold text-slate-900 dark:text-white">
                    {l.title}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => beginEditLesson(l)}
                    className="p-2 rounded-lg text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/40 cursor-pointer"
                    aria-label={`تعديل ${l.title}`}
                    title="تعديل الدرس"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyLessonLink(l)}
                    className="p-2 rounded-lg text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40 cursor-pointer"
                    aria-label={`نسخ رابط ${l.title}`}
                    title="نسخ رابط الدرس"
                  >
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => saveLesson({ ...l, isPublished: !l.isPublished })}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label={l.isPublished ? 'إخفاء الدرس' : 'إظهار الدرس'}
                    title={l.isPublished ? 'إخفاء الدرس' : 'إظهار الدرس'}
                  >
                    {l.isPublished ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteLesson(l)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label={`حذف ${l.title}`}
                    title="حذف الدرس"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summaries */}
      {activeTab === 'summaries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            id="summary-editor"
            onSubmit={handleSaveSummary}
            className={`lg:col-span-5 rounded-2xl border p-6 space-y-4 ${editingSummaryId ? 'border-sky-400 ring-2 ring-sky-100 dark:ring-sky-950' : 'border-slate-200 dark:border-slate-800'} bg-white dark:bg-slate-900`}
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {editingSummaryId ? 'تعديل كتاب أو مذكرة أو ملخص' : 'إضافة كتاب أو مذكرة أو ملخص'}
            </h3>
            <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
              سيظهر المورد في مكتبة القسم المختار مباشرة، ولا يلزم ربطه بفصل محدد.
            </p>
            <select
              value={sumTrack}
              onChange={(e) => {
                setSumTrack(e.target.value as TrackId);
                setSumChapterId('');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="scientific">القسم العلمي</option>
              <option value="literary">القسم الأدبي</option>
            </select>
            <select
              value={sumResourceType}
              onChange={(e) => setSumResourceType(e.target.value as SummaryResourceType)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="summary">ملخص</option>
              <option value="book">كتاب</option>
              <option value="question_bank">مذكرة أسئلة</option>
              <option value="other">ملف تعليمي آخر</option>
            </select>
            <select
              value={sumChapterId}
              onChange={(e) => setSumChapterId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">مكتبة القسم بالكامل (بدون فصل محدد)</option>
              {chapters
                .filter((c) => c.sectionId === sumTrack)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    مرتبط بالفصل: {c.title}
                  </option>
                ))}
            </select>
            <input
              type="text"
              required
              value={sumTitle}
              onChange={(e) => setSumTitle(e.target.value)}
              placeholder="عنوان الكتاب أو المذكرة أو الملخص"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <textarea
              rows={3}
              required
              value={sumDesc}
              onChange={(e) => setSumDesc(e.target.value)}
              placeholder="وصف مختصر للمورد التعليمي"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="url"
              dir="ltr"
              value={sumFileUrl}
              onChange={(e) => setSumFileUrl(e.target.value)}
              placeholder="رابط الكتاب أو المذكرة من Google Drive أو PDF"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 min-w-[180px] px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'جارٍ الحفظ...' : editingSummaryId ? 'حفظ التعديلات' : 'نشر المورد في مكتبة القسم'}
              </button>
              {editingSummaryId && (
                <button
                  type="button"
                  onClick={resetSummaryForm}
                  className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {summaries.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {s.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
                    {' · '}
                    {s.resourceType === 'book' ? 'كتاب' : s.resourceType === 'question_bank' ? 'مذكرة أسئلة' : s.resourceType === 'other' ? 'ملف تعليمي' : 'ملخص'}
                  </div>
                  <div className="font-display font-bold">{s.title}</div>
                  {s.description && <div className="text-xs text-slate-500 mt-1">{s.description}</div>}
                  {s.fileUrl ? <a href={s.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-700 underline mt-1 inline-block">فتح الرابط المحفوظ</a> : <div className="text-xs text-amber-600 mt-1">لم يُضف رابط لهذا المورد</div>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => beginEditSummary(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer"
                    aria-label={`تعديل ${s.title}`}
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSummary(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer"
                    aria-label={`حذف ${s.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Activities Builder */}
      {activeTab === 'activities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            id="activity-editor"
            onSubmit={handleSaveActivity}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {editingActivityId ? 'تعديل التطبيق التفاعلي' : 'منشئ الأنشطة التفاعلية (بدون كتابة كود)'}
              </h3>
              {editingActivityId && (
                <button type="button" onClick={resetActivityForm} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-extrabold text-slate-800 dark:text-white cursor-pointer">
                  <X className="w-4 h-4" aria-hidden="true" /> إلغاء التعديل
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={actTrack}
                onChange={(e) => setActTrack(e.target.value as TrackId)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="scientific">القسم العلمي</option>
                <option value="literary">القسم الأدبي</option>
              </select>
              <select
                required
                value={actChapterId}
                onChange={(e) => setActChapterId(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="">اختر الفصل...</option>
                {chapters
                  .filter((c) => c.sectionId === actTrack)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
              <select
                value={actLessonId}
                onChange={(e) => setActLessonId(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="">ربط بدرس (اختياري)</option>
                {lessons
                  .filter((l) => l.sectionId === actTrack)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
              </select>
            </div>

            <input
              type="text"
              required
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              placeholder="عنوان النشاط التفاعلي"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              value={actDesc}
              onChange={(e) => setActDesc(e.target.value)}
              placeholder="تعليمات مختصرة للطالب"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />

            {/* Question Builder Box */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50 dark:bg-slate-950/50">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                إضافة فقرة سؤال جديدة للنشاط ({actQuestions.length} فقرات مضافة)
              </div>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as ActivityQuestionType)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="mcq">اختيار من متعدد</option>
                <option value="true_false">صح وخطأ</option>
                <option value="fill_blank">أكمل الفراغ</option>
                <option value="matching">المطابقة</option>
                <option value="ordering">ترتيب الخطوات</option>
                <option value="flashcard">بطاقة تعليمية</option>
              </select>
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="نص السؤال أو المصطلح"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
              {(qType === 'mcq' || qType === 'ordering' || qType === 'matching') && (
                <textarea
                  rows={3}
                  value={qOptionsRaw}
                  onChange={(e) => setQOptionsRaw(e.target.value)}
                  placeholder={
                    qType === 'mcq'
                      ? 'اكتب كل خيار في سطر مستقل'
                      : qType === 'ordering'
                        ? 'اكتب الخطوات بالترتيب الصحيح (كل خطوة في سطر)'
                        : 'اكتب كل زوج بصيغة: العنصر :: المطابق له'
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              )}
              {(qType === 'mcq' || qType === 'fill_blank') && (
                <input
                  type="text"
                  value={qCorrect}
                  onChange={(e) => setQCorrect(e.target.value)}
                  placeholder="الإجابة الصحيحة تماماً"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              )}
              {qType === 'true_false' && (
                <select
                  value={qCorrect || 'صح'}
                  onChange={(e) => setQCorrect(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="صح">الإجابة الصحيحة: صح</option>
                  <option value="خطأ">الإجابة الصحيحة: خطأ</option>
                </select>
              )}
              {qType === 'flashcard' && (
                <input
                  type="text"
                  value={qBack}
                  onChange={(e) => setQBack(e.target.value)}
                  placeholder="الإجابة / التعريف على ظهر البطاقة"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              )}
              <input
                type="text"
                value={qFeedback}
                onChange={(e) => setQFeedback(e.target.value)}
                placeholder="تغذية راجعة للطالب بعد التصحيح (اختياري)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
              <button
                type="button"
                onClick={handleAddQuestionToDraft}
                className="px-4 py-2 rounded-lg border border-sky-600 text-sky-700 dark:text-sky-400 text-xs font-bold cursor-pointer"
              >
                + إضافة الفقرة إلى النشاط
              </button>
            </div>

            {actQuestions.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-extrabold text-slate-800 dark:text-white">
                  فقرات هذا التطبيق ({actQuestions.length})
                </div>
                {actQuestions.map((q, idx) => (
                  <div key={q.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                    <span className="min-w-0 text-sm font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {q.prompt}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border-2 border-rose-300 bg-rose-50 px-4 py-2 text-sm font-extrabold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" /> حذف الفقرة
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="flex-1 min-w-[180px] min-h-[52px] px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-base font-extrabold cursor-pointer"
              >
                {editingActivityId ? 'حفظ التعديلات' : 'حفظ ونشر النشاط التفاعلي'}
              </button>
              {editingActivityId && (
                <button
                  type="button"
                  onClick={resetActivityForm}
                  className="min-h-[52px] px-5 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 text-base font-extrabold text-slate-900 dark:text-white cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 space-y-3">
            {activities.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {a.sectionId === 'scientific' ? 'العلمي' : 'الأدبي'} · {a.questions.length} أسئلة
                  </div>
                  <div className="font-display text-base font-extrabold text-slate-900 dark:text-white">{a.title}</div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => beginEditActivity(a)}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-sky-400 bg-sky-50 px-5 py-2.5 text-base font-extrabold text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-100 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" /> تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteActivity(a)}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-rose-400 bg-rose-50 px-5 py-2.5 text-base font-extrabold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifications Management */}
      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            id="notification-editor"
            onSubmit={handleSaveNotification}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {editingLegacyKey
                ? 'تعديل إعلان قديم'
                : editingNotifId
                  ? 'تعديل الإشعار المحدد'
                  : 'نشر إشعار أو رابط صفحة جديدة'}
            </h3>
            {!editingLegacyKey && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">نوع الإشعار</label>
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value as NotificationType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {Object.entries(NOTIFICATION_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">القسم المستهدف</label>
                <select
                  value={notifTarget}
                  onChange={(e) => setNotifTarget(e.target.value as NotificationTarget)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="all">جميع الطلاب</option>
                  <option value="scientific">القسم العلمي فقط</option>
                  <option value="literary">القسم الأدبي فقط</option>
                </select>
              </div>
              </div>
            )}

            <input
              type="text"
              required
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="عنوان الإشعار (مثال: تم نشر صفحة مراجعة الفصل الأول)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <textarea
              rows={3}
              required
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="نص الإشعار أو التعليمات..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            {!editingLegacyKey && (
              <input
                type="url"
                dir="ltr"
                value={notifLink}
                onChange={(e) => setNotifLink(e.target.value)}
                placeholder="رابط مرتبط بالإعلان (اختياري)"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            )}

            {!editingLegacyKey && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">الأولوية</label>
                <select
                  value={notifPriority}
                  onChange={(e) => setNotifPriority(e.target.value as NotificationPriority)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="normal">عادي</option>
                  <option value="important">مهم</option>
                  <option value="urgent">عاجل</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">موعد التنفيذ</label>
                <input
                  type="date"
                  value={notifActionDate}
                  onChange={(e) => setNotifActionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">تاريخ الانتهاء</label>
                <input
                  type="date"
                  value={notifExpiresAt}
                  onChange={(e) => setNotifExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              </div>
            )}

            {!editingLegacyKey && (
              <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPinned}
                  onChange={(e) => setNotifPinned(e.target.checked)}
                />
                <span>تثبيت الإشعار في الأعلى</span>
              </label>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? 'جاري الحفظ...'
                  : editingLegacyKey || editingNotifId
                    ? 'حفظ التعديلات'
                    : 'نشر الإشعار الآن'}
              </button>
              {(editingLegacyKey || editingNotifId) && (
                <button
                  type="button"
                  onClick={cancelNotificationEdit}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  إلغاء التعديل
                </button>
              )}
            </div>

            {statusMessage && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                {errorMessage}
              </p>
            )}
          </form>

          <div className="lg:col-span-6 space-y-6">
            <section className="space-y-3">
              <h4 className="font-bold text-slate-900 dark:text-white">إشعارات المنصة</h4>
              {platformNotifs.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500">
                  لا توجد إشعارات جديدة محفوظة في المنصة حتى الآن.
                </p>
              )}
              {platformNotifs.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {NOTIFICATION_TYPE_LABELS[n.type]} · {n.targetSection === 'all' ? 'عام' : n.targetSection === 'scientific' ? 'علمي' : 'أدبي'} · {n.status === 'archived' ? 'مؤرشف' : 'نشط'}
                    </div>
                    <div className="font-display font-bold mt-1">{n.title}</div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{n.body}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-2">
                    <button
                      type="button"
                      onClick={() => beginEditNotification(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleNotificationPin(n)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${n.isPinned ? 'text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-300' : 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300'}`}
                    >
                      <Pin className="w-3.5 h-3.5" aria-hidden="true" /> {n.isPinned ? 'إلغاء التثبيت' : 'تثبيت'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleNotificationArchive(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" aria-hidden="true" /> {n.status === 'active' ? 'أرشفة' : 'استعادة'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotification(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> حذف
                    </button>
                  </div>
                </div>
              ))}
            </section>

            <section className="space-y-3">
              <h4 className="font-bold text-slate-900 dark:text-white">الإعلانات القديمة من قاعدة البيانات السابقة</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يمكنك تعديل العنوان والنص أو حذف إعلان قديم منفرداً. لا يتم تغيير بقية بيانات Firebase.
              </p>
              {legacyNotifs.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500">
                  لا توجد إعلانات قديمة.
                </p>
              )}
              {legacyNotifs.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <div className="font-display font-bold">{n.title}</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{n.body}</p>
                  <div className="flex flex-wrap gap-2 border-t border-slate-100 dark:border-slate-800 pt-2">
                    <button
                      type="button"
                      onClick={() => beginEditLegacyNotification(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> تعديل العنوان والنص
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotification(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> حذف الإعلان القديم
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {/* School Projects and Legacy Activities */}
      {activeTab === 'school' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/20 p-5 space-y-2">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              المشاريع والتكليفات الورقية
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              أضف سؤالاً أو مشروعاً ينجزه الطالب على الورق. يمكنك نشره كنص، أو نص مع كود VB6، أو صورة للسؤال.
              اختر الشعبة المستهدفة حتى يظهر التكليف في قسمها فقط.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              id="school-project-editor"
              onSubmit={handleSaveSchoolProject}
              className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {editingProjectId ? 'تعديل المشروع أو التكليف' : 'إضافة مشروع أو تكليف جديد'}
                </h4>
                {editingProjectId && (
                  <button type="button" onClick={resetSchoolProjectForm} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white">
                    <X className="w-4 h-4" aria-hidden="true" /> إلغاء
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">الشعبة المستهدفة</label>
                <select
                  value={projectTrack}
                  onChange={(e) => setProjectTrack(e.target.value as TrackId)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="scientific">القسم العلمي</option>
                  <option value="literary">القسم الأدبي</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">عنوان المشروع أو السؤال</label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="مثال: تطبيق عملي على المصفوفات في VB6"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">طريقة عرض التكليف</label>
                <select
                  value={projectFormat}
                  onChange={(e) => setProjectFormat(e.target.value as SchoolProjectFormat)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="text">نص فقط</option>
                  <option value="vb6">نص مع كود VB6</option>
                  <option value="image">صورة للسؤال أو التطبيق</option>
                </select>
              </div>

              {projectFormat !== 'image' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">السؤال والتعليمات المطلوبة من الطالب</label>
                  <textarea
                    rows={5}
                    required
                    value={projectInstructions}
                    onChange={(e) => setProjectInstructions(e.target.value)}
                    placeholder="اكتب نص السؤال أو خطوات المشروع. وضّح أن الإجابة تُجهّز ورقياً."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm leading-relaxed"
                  />
                </div>
              )}

              {projectFormat === 'vb6' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">كود VB6</label>
                  <textarea
                    rows={8}
                    dir="ltr"
                    spellCheck={false}
                    value={projectCode}
                    onChange={(e) => setProjectCode(e.target.value)}
                    placeholder="Private Sub Command1_Click()\n    ...\nEnd Sub"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-100 font-mono text-xs leading-relaxed"
                  />
                </div>
              )}

              {projectFormat === 'image' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">مسار صورة السؤال أو التطبيق</label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={projectImageUrl}
                    onChange={(e) => setProjectImageUrl(e.target.value)}
                    placeholder="images/projects/project-01.webp"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                  <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    ارفع الصورة داخل <b dir="ltr">public/images/projects/</b> في GitHub، ثم أدخل مسارها النسبي هنا. مثال: <b dir="ltr">images/projects/project-01.webp</b>.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-w-[150px] px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                >
                  {editingProjectId ? 'حفظ التعديلات' : 'نشر التكليف للطلاب'}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetSchoolProjectForm}
                    className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
                  >
                    إلغاء التعديل
                  </button>
                )}
              </div>
            </form>

            <section className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-display font-bold text-slate-900 dark:text-white">التكليفات المنشورة</h4>
                <span className="text-xs text-slate-500 tabular-nums">{schoolProjects.length} تكليف</span>
              </div>
              {schoolProjects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500">
                  لم تُضف مشاريع أو تكليفات بعد.
                </div>
              ) : (
                [...schoolProjects].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).map((project) => (
                  <article key={project.id} className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/20 p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-sky-800 dark:text-sky-300">
                          <span>{project.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}</span>
                          <span>·</span>
                          <span>{project.format === 'text' ? 'نص' : project.format === 'vb6' ? 'نص + VB6' : 'صورة'}</span>
                        </div>
                        <h5 className="font-bold text-slate-900 dark:text-white">{project.title}</h5>
                        {project.instructions && <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{project.instructions}</p>}
                        {project.format === 'vb6' && project.vb6Code && (
                          <pre dir="ltr" className="overflow-x-auto rounded-lg bg-slate-950 text-emerald-100 p-3 text-xs font-mono whitespace-pre-wrap">{project.vb6Code}</pre>
                        )}
                        {project.format === 'image' && project.imageUrl && (
                          <a href={resolveAssetUrl(project.imageUrl)} target="_blank" rel="noreferrer" className="text-sm text-sky-700 dark:text-sky-300 underline">فتح صورة التكليف</a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={() => beginEditSchoolProject(project)} className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-sky-400 bg-sky-50 px-5 py-2.5 text-base font-extrabold text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-100 cursor-pointer">
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> تعديل
                        </button>
                        <button type="button" onClick={() => handleDeleteSchoolProject(project)} className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-rose-400 bg-rose-50 px-5 py-2.5 text-base font-extrabold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> حذف
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </section>
          </div>

          <details className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <summary className="font-bold text-slate-800 dark:text-white cursor-pointer">أرشيف الفعاليات المدرسية القديمة (اختياري)</summary>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
              <form
                id="school-activity-editor"
                onSubmit={handleSaveSchoolActivity}
                className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {editingSchoolActivityId ? 'تعديل الفعالية' : 'إضافة فعالية أو خبر مدرسي'}
                  </h4>
                  {editingSchoolActivityId && (
                    <button type="button" onClick={resetSchoolActivityForm} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-extrabold text-slate-800 dark:text-white cursor-pointer">
                      <X className="w-4 h-4" aria-hidden="true" /> إلغاء التعديل
                    </button>
                  )}
                </div>
                <select
                  value={schCat}
                  onChange={(e) => setSchCat(e.target.value as SchoolActivityCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {Object.entries(SCHOOL_ACTIVITY_CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <input type="text" required value={schTitle} onChange={(e) => setSchTitle(e.target.value)} placeholder="عنوان الفعالية" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input type="date" value={schDate} onChange={(e) => setSchDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <textarea rows={3} required value={schDesc} onChange={(e) => setSchDesc(e.target.value)} placeholder="وصف وتقرير الفعالية" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input type="url" dir="ltr" value={schImage} onChange={(e) => setSchImage(e.target.value)} placeholder="رابط صورة الفعالية (اختياري)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="flex-1 min-w-[160px] min-h-[52px] px-4 py-3 rounded-xl bg-slate-800 text-white text-base font-extrabold cursor-pointer">
                    {editingSchoolActivityId ? 'حفظ التعديلات' : 'نشر الفعالية'}
                  </button>
                  {editingSchoolActivityId && (
                    <button type="button" onClick={resetSchoolActivityForm} className="min-h-[52px] px-5 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 text-base font-extrabold text-slate-900 dark:text-white cursor-pointer">
                      إلغاء التعديل
                    </button>
                  )}
                </div>
              </form>
              <div className="lg:col-span-7 space-y-3">
                {schoolActivities.map((sa) => (
                  <div key={sa.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">{SCHOOL_ACTIVITY_CATEGORY_LABELS[sa.category]} · {sa.date}</div>
                      <div className="font-display font-bold">{sa.title}</div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button type="button" onClick={() => beginEditSchoolActivity(sa)} className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-sky-400 bg-sky-50 px-5 py-2.5 text-base font-extrabold text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-100 cursor-pointer">
                        <Pencil className="w-4 h-4" aria-hidden="true" /> تعديل
                      </button>
                      <button type="button" onClick={() => handleDeleteSchoolActivity(sa)} className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg border-2 border-rose-400 bg-rose-50 px-5 py-2.5 text-base font-extrabold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 cursor-pointer">
                        <Trash2 className="w-4 h-4" aria-hidden="true" /> حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}

      {/* External App Links Manager */}
      {activeTab === 'links' && (
        <form
          onSubmit={handleSaveExternalLinks}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 max-w-3xl"
        >
          <div className="flex items-center gap-2 text-lg font-display font-bold text-slate-900 dark:text-white">
            <Link2 className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <h3>إدارة روابط التطبيقات والصفحات الخارجية</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">فيديوهات العلمي</label>
              <input
                type="url"
                dir="ltr"
                value={linksForm.scientificVideosUrl}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, scientificVideosUrl: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">فيديوهات الأدبي</label>
              <input
                type="url"
                dir="ltr"
                value={linksForm.literaryVideosUrl}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, literaryVideosUrl: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الاختبارات والمراجعة</label>
              <input
                type="url"
                dir="ltr"
                value={linksForm.quizzesReviewUrl}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, quizzesReviewUrl: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الامتحانات الشهرية</label>
              <input
                type="url"
                dir="ltr"
                value={linksForm.monthlyExamsUrl}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, monthlyExamsUrl: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">رابط PDF مذكرة الأسئلة (الثالث العلمي)</label>
              <input
                type="url"
                dir="ltr"
                value={linksForm.questionBankPdfUrl}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, questionBankPdfUrl: e.target.value }))
                }
                placeholder="https://.../question-bank.pdf"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">وصف مذكرة الأسئلة</label>
              <textarea
                rows={2}
                value={linksForm.questionBankDescription}
                onChange={(e) =>
                  setLinksForm((prev) => ({ ...prev, questionBankDescription: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>حفظ الروابط في قاعدة البيانات</span>
          </button>
        </form>
      )}
    </div>
  );
}