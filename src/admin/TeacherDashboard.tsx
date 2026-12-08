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
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  deleteChapter,
  deleteInteractiveActivity,
  deleteLesson,
  deletePlatformNotification,
  deleteSchoolActivity,
  deleteSummary,
  saveChapter,
  saveInteractiveActivity,
  saveLesson,
  savePlatformNotification,
  saveSchoolActivity,
  saveSummary,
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
  SummaryItem,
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
  const [lessonFileTitle, setLessonFileTitle] = useState('');
  const [lessonFileUrl, setLessonFileUrl] = useState('');

  // --- Summaries Form State ---
  const [sumTrack, setSumTrack] = useState<TrackId>('scientific');
  const [sumChapterId, setSumChapterId] = useState('');
  const [sumTitle, setSumTitle] = useState('');
  const [sumDesc, setSumDesc] = useState('');
  const [sumFileUrl, setSumFileUrl] = useState('');

  // --- Interactive Activity Form State ---
  const [actTrack, setActTrack] = useState<TrackId>('scientific');
  const [actChapterId, setActChapterId] = useState('');
  const [actLessonId, setActLessonId] = useState('');
  const [actTitle, setActTitle] = useState('');
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [actDesc, setActDesc] = useState('');
  const [actQuestions, setActQuestions] = useState<ActivityQuestion[]>([]);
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

  // --- School Activity Form State ---
  const [schTitle, setSchTitle] = useState('');
  const [schCat, setSchCat] = useState<SchoolActivityCategory>('technical');
  const [schDate, setSchDate] = useState('');
  const [schDesc, setSchDesc] = useState('');
  const [schImage, setSchImage] = useState('');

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
const handleEditLesson = (lesson: Lesson) => {
  setEditingLessonId(lesson.id);
  setLessonTrack(lesson.sectionId);
  setLessonChapterId(lesson.chapterId);
  setLessonOrder(lesson.order);
  setLessonTitle(lesson.title);
  setLessonContent(lesson.content);
  setLessonSummary(lesson.summaryText || '');
  setLessonVideoUrl(lesson.videoUrl || '');
  setLessonFileTitle(lesson.attachments?.[0]?.title || '');
  setLessonFileUrl(lesson.attachments?.[0]?.url || '');
  setStatusMessage('يمكنك الآن تعديل بيانات الدرس ثم حفظ التغييرات.');
  setErrorMessage(null);
};
  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Lesson = {
    id: editingLessonId ?? makeId('ls'),
        sectionId: lessonTrack,
        chapterId: lessonChapterId,
        order: Number(lessonOrder) || 1,
        title: lessonTitle.trim(),
        content: lessonContent.trim(),
        summaryText: lessonSummary.trim() || undefined,
        videoUrl: lessonVideoUrl.trim() || undefined,
        attachments:
          lessonFileUrl.trim()
            ? [
                {
                  title: lessonFileTitle.trim() || 'ملف الدرس',
                  url: lessonFileUrl.trim(),
                  type: 'pdf',
                },
              ]
            : undefined,
       isPublished: editingLessonId
  ? (lessons.find((lesson) => lesson.id === editingLessonId)?.isPublished ?? true)
  : true,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      await saveLesson(payload);
      setLessonTitle('');
      setLessonContent('');
      setLessonSummary('');
      setLessonVideoUrl('');
      setLessonFileTitle('');
      setLessonFileUrl('');
      setEditingLessonId(null);
      notify('تم حفظ الدرس بنجاح.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: SummaryItem = {
        id: makeId('sum'),
        sectionId: sumTrack,
        chapterId: sumChapterId,
        title: sumTitle.trim(),
        description: sumDesc.trim(),
        fileUrl: sumFileUrl.trim() || undefined,
        isPublished: true,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      await saveSummary(payload);
      setSumTitle('');
      setSumDesc('');
      setSumFileUrl('');
      notify('تم حفظ الملخص بنجاح.');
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

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actQuestions.length === 0) {
      setErrorMessage('أضف سؤالاً واحداً على الأقل قبل حفظ النشاط التفاعلي.');
      return;
    }
    try {
      const payload: InteractiveActivity = {
        id: makeId('act'),
        sectionId: actTrack,
        chapterId: actChapterId,
        lessonId: actLessonId || undefined,
        title: actTitle.trim(),
        description: actDesc.trim(),
        questions: actQuestions,
        isPublished: true,
      };
      await saveInteractiveActivity(payload);
      setActTitle('');
      setActDesc('');
      setActQuestions([]);
      notify('تم نشر النشاط التفاعلي بنجاح.');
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
      const now = new Date();
      const payload: PlatformNotification = {
        id: makeId('notif'),
        title: notifTitle.trim(),
        body: notifBody.trim(),
        type: notifType,
        targetSection: notifTarget,
        publishedDate: now.toISOString().slice(0, 10),
        publishedTime: now.toTimeString().slice(0, 5),
        actionDate: notifActionDate || undefined,
        expiresAt: notifExpiresAt || undefined,
        linkUrl: notifLink.trim() || undefined,
        status: 'active',
        priority: notifPriority,
        isPinned: notifPinned,
        source: 'platform',
      };
      await savePlatformNotification(payload);
      setNotifTitle('');
      setNotifBody('');
      setNotifLink('');
      setNotifActionDate('');
      setNotifExpiresAt('');
      setNotifPinned(false);
      notify('تم نشر الإشعار بنجاح وحفظه في قاعدة البيانات!');
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchoolActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: SchoolActivity = {
        id: makeId('sch'),
        title: schTitle.trim(),
        category: schCat,
        date: schDate || new Date().toISOString().slice(0, 10),
        shortDescription: schDesc.trim(),
        coverImageUrl: schImage.trim() || undefined,
        isPublished: true,
      };
      await saveSchoolActivity(payload);
      setSchTitle('');
      setSchDesc('');
      setSchImage('');
      notify('تمت إضافة النشاط المدرسي بنجاح.');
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

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'ملخص اللوحة' },
    { id: 'chapters', label: 'الفصول' },
    { id: 'lessons', label: 'الدروس' },
    { id: 'summaries', label: 'الملخصات والملفات' },
    { id: 'activities', label: 'الأنشطة التفاعلية' },
    { id: 'notifications', label: 'الإشعارات والروابط' },
    { id: 'school', label: 'النشاطات المدرسية' },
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
            { label: 'النشاطات المدرسية', count: schoolActivities.length, icon: Trophy },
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
            onSubmit={handleSaveLesson}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
  {editingLessonId ? 'تعديل بيانات الدرس' : 'إضافة درس جديد'}
</h3>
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
                rows={2}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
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
              <span>{editingLessonId ? 'حفظ التعديلات' : 'نشر الدرس'}</span>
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
  onClick={() => handleEditLesson(l)}
  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
  aria-label={`تعديل ${l.title}`}
>
  تعديل
</button>
                  <button
                    type="button"
                    onClick={() => saveLesson({ ...l, isPublished: !l.isPublished })}
                    className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label={l.isPublished ? 'إخفاء الدرس' : 'إظهار الدرس'}
                  >
                    {l.isPublished ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLesson(l.id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label={`حذف ${l.title}`}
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
            onSubmit={handleSaveSummary}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              إضافة ملخص أو ملف PDF
            </h3>
            <select
              value={sumTrack}
              onChange={(e) => setSumTrack(e.target.value as TrackId)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="scientific">القسم العلمي</option>
              <option value="literary">القسم الأدبي</option>
            </select>
            <select
              required
              value={sumChapterId}
              onChange={(e) => setSumChapterId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">اختر الفصل...</option>
              {chapters
                .filter((c) => c.sectionId === sumTrack)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
            </select>
            <input
              type="text"
              required
              value={sumTitle}
              onChange={(e) => setSumTitle(e.target.value)}
              placeholder="عنوان الملخص"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <textarea
              rows={3}
              required
              value={sumDesc}
              onChange={(e) => setSumDesc(e.target.value)}
              placeholder="وصف الملخص"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="url"
              dir="ltr"
              value={sumFileUrl}
              onChange={(e) => setSumFileUrl(e.target.value)}
              placeholder="رابط ملف PDF"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              className="w-full px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
            >
              حفظ الملخص
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {summaries.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {s.sectionId === 'scientific' ? 'العلمي' : 'الأدبي'}
                  </div>
                  <div className="font-display font-bold">{s.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSummary(s.id)}
                  className="p-2 text-rose-600 cursor-pointer"
                  aria-label="حذف الملخص"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Activities Builder */}
      {activeTab === 'activities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveActivity}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              منشئ الأنشطة التفاعلية (بدون كتابة كود)
            </h3>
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

            <button
              type="submit"
              className="w-full px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
            >
              حفظ ونشر النشاط التفاعلي
            </button>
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
                  <div className="font-display font-bold">{a.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteInteractiveActivity(a.id)}
                  className="p-2 text-rose-600 cursor-pointer"
                  aria-label="حذف النشاط"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifications Management */}
      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveNotification}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              نشر إشعار أو رابط صفحة جديدة
            </h3>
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
            <input
              type="url"
              dir="ltr"
              value={notifLink}
              onChange={(e) => setNotifLink(e.target.value)}
              placeholder="رابط مرتبط بالإعلان (اختياري)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />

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

            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={notifPinned}
                onChange={(e) => setNotifPinned(e.target.checked)}
              />
              <span>تثبيت الإشعار في الأعلى</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري النشر...' : 'نشر الإشعار الآن'}
            </button>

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

          <div className="lg:col-span-6 space-y-3">
            {platformNotifs.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {NOTIFICATION_TYPE_LABELS[n.type]} · {n.status === 'archived' ? 'مؤرشف' : 'نشط'}
                  </div>
                  <div className="font-display font-bold">{n.title}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => savePlatformNotification({ ...n, isPinned: !n.isPinned })}
                    className={`p-2 rounded-lg cursor-pointer ${
                      n.isPinned ? 'text-amber-600' : 'text-slate-400'
                    }`}
                    aria-label="تثبيت أو إلغاء التثبيت"
                  >
                    <Pin className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      savePlatformNotification({
                        ...n,
                        status: n.status === 'active' ? 'archived' : 'active',
                      })
                    }
                    className="p-2 rounded-lg text-slate-500 cursor-pointer"
                    aria-label="أرشفة الإشعار"
                  >
                    <Archive className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePlatformNotification(n.id)}
                    className="p-2 rounded-lg text-rose-600 cursor-pointer"
                    aria-label="حذف الإشعار"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* School Activities */}
      {activeTab === 'school' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSchoolActivity}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              إضافة نشاط مدرسي
            </h3>
            <select
              value={schCat}
              onChange={(e) => setSchCat(e.target.value as SchoolActivityCategory)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {Object.entries(SCHOOL_ACTIVITY_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={schTitle}
              onChange={(e) => setSchTitle(e.target.value)}
              placeholder="عنوان النشاط"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="date"
              value={schDate}
              onChange={(e) => setSchDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <textarea
              rows={3}
              required
              value={schDesc}
              onChange={(e) => setSchDesc(e.target.value)}
              placeholder="وصف وتقرير النشاط"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="url"
              dir="ltr"
              value={schImage}
              onChange={(e) => setSchImage(e.target.value)}
              placeholder="رابط صورة النشاط (اختياري)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              className="w-full px-4 py-3 rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold cursor-pointer"
            >
              نشر النشاط المدرسي
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {schoolActivities.map((sa) => (
              <div
                key={sa.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-slate-500">
                    {SCHOOL_ACTIVITY_CATEGORY_LABELS[sa.category]} · {sa.date}
                  </div>
                  <div className="font-display font-bold">{sa.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSchoolActivity(sa.id)}
                  className="p-2 text-rose-600 cursor-pointer"
                  aria-label="حذف النشاط المدرسي"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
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
