import React, { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { auth, FIREBASE_CONNECTION_STATUS } from '../services/firebaseConfig';
import { checkIsAdminUid } from '../services/databaseService';
import { usePlatform } from '../context/PlatformContext';
import { TeacherDashboard } from '../admin/TeacherDashboard';

const RECOMMENDED_RULES_JSON = `{
  "rules": {
    "notifications": {
      ".read": true,
      ".write": "auth != null && ((auth.token.email === 'jalocity0@gmail.com' && auth.token.email_verified === true) || root.child('platform/admins').child(auth.uid).val() === true)"
    },
    "platform": {
      ".read": true,
      ".write": "auth != null && ((auth.token.email === 'jalocity0@gmail.com' && auth.token.email_verified === true) || root.child('platform/admins').child(auth.uid).val() === true)",
      "admins": {
        ".read": "auth != null",
        ".write": "auth != null && auth.token.email === 'jalocity0@gmail.com' && auth.token.email_verified === true"
      }
    }
  }
}`;

export function AdminPortalPage() {
  const { platformRulesReady, recheckPlatformRules } = usePlatform();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const initialTab =
    requestedTab === 'notifications'
      ? 'notifications'
      : requestedTab === 'links'
        ? 'links'
        : 'overview';

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);
  const [testingRules, setTestingRules] = useState(false);
  const [rulesCheckNotice, setRulesCheckNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminOk = await checkIsAdminUid(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified,
        );
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setCheckingAuth(false);
    });
    return () => unsub();
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setAuthError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setAuthError(
          'تسجيل الدخول بالبريد وكلمة المرور غير مفعل بعد في Firebase Console ← Authentication ← Sign-in method.',
        );
      } else {
        setAuthError(msg || 'تعذر تسجيل الدخول.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `هذا النطاق (${host}) غير مضاف في النطاقات المصرح بها في Firebase Console ← Authentication ← Settings ← Authorized domains. أضف النطاق هناك أو استخدم تسجيل الدخول بالبريد وكلمة المرور.`,
        );
      } else {
        setAuthError(msg || 'تعذر تسجيل الدخول عبر Google.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(RECOMMENDED_RULES_JSON);
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      setCopiedRules(false);
    }
  };

  const handleRecheckRules = async () => {
    setTestingRules(true);
    setRulesCheckNotice(null);
    const ok = await recheckPlatformRules();
    setRulesCheckNotice(
      ok
        ? 'تم التحقق بنجاح: مسارات المنصة (/platform/*) مفتوحة وجاهزة للنشر!'
        : 'لا يزال المسار /platform/* محجوباً (Permission denied). تأكد من نشر القواعد في Firebase Console ← Realtime Database ← Rules.',
    );
    setTestingRules(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Firebase Inspection & Rules Readiness Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[#0F2942] dark:text-sky-400">
            <Database className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              لوحة تحكم المعلم وحالة الربط
            </h1>
          </div>

          <button
            type="button"
            onClick={handleRecheckRules}
            disabled={testingRules}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingRules ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>اختبار الاتصال الآن</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>مشروع Firebase المتصل: {FIREBASE_CONNECTION_STATUS.projectId} (Realtime Database)</span>
          </div>
          <p>
            العقدة القديمة <code dir="ltr">/notifications</code> تقرأ الآن بنجاح دون أي تعديل عليها.
            {platformRulesReady
              ? ' ومسارات المنصة الجديدة (/platform/*) مفعلة وجاهزة للإضافة والتعديل.'
              : ' لتفعيل إنشاء الإشعارات والدروس الجديدة في (/platform/*)، يجب نشر قواعد الأمان أدناه في Firebase Console.'}
          </p>
        </div>

        {rulesCheckNotice && (
          <div
            className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold ${
              platformRulesReady
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
            }`}
          >
            {rulesCheckNotice}
          </div>
        )}

        {!platformRulesReady && (
          <div className="rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/20 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>خطوة مطلوبة لتفعيل النشر (في Firebase Console ← Realtime Database ← Rules):</span>
              </div>
              <button
                type="button"
                onClick={handleCopyRules}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F2942] dark:bg-sky-600 text-white text-xs font-bold cursor-pointer"
              >
                {copiedRules ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>نسخ قواعد الأمان</span>
                  </>
                )}
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs overflow-x-auto leading-relaxed"
            >
              {RECOMMENDED_RULES_JSON}
            </pre>
          </div>
        )}
      </div>

      {/* Authentication & Teacher Dashboard */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#0F2942] dark:text-sky-400" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {isAdmin ? 'إدارة محتوى المنصة والإشعارات' : 'تسجيل دخول المعلم (Firebase Authentication)'}
            </h2>
          </div>

          {user && (
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          )}
        </div>

        {checkingAuth ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">جاري التحقق من حالة الجلسة...</p>
        ) : user ? (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                الحساب المسجل: <span dir="ltr">{user.email}</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                معرف المستخدم (UID): <code dir="ltr">{user.uid}</code>
              </div>
              {isAdmin ? (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 pt-1">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>تم التحقق من صلاحية المعلم الإداري بنجاح</span>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 pt-1">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    هذا الحساب غير مصرح له كإداري بعد. سجل الدخول بالحساب الإداري المعتمد{' '}
                    <code dir="ltr">jalocity0@gmail.com</code> أو أضف المعرف{' '}
                    <code dir="ltr">platform/admins/{user.uid}: true</code> في قاعدة البيانات.
                  </span>
                </div>
              )}
            </div>

            {isAdmin && <TeacherDashboard initialTab={initialTab} />}
          </div>
        ) : (
          <form onSubmit={handleEmailLogin} className="space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                البريد الإلكتروني للمعلم
              </label>
              <input
                id="admin-email"
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jalocity0@gmail.com"
                className="w-full px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                كلمة المرور
              </label>
              <input
                id="admin-password"
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 leading-relaxed" role="alert">
                {authError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'جاري الدخول...' : 'دخول المعلم'}</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span>الدخول بحساب Google</span>
              </button>
            </div>
          </form>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <Link to="/" className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline">
            العودة إلى الصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
