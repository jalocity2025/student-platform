import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ActivityQuestion, InteractiveActivity } from '../types/platform';

function normalizeArabicText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

interface ActivityEngineProps {
  activity: InteractiveActivity;
}

export function ActivityEngine({ activity }: ActivityEngineProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, Record<string, string>>>({});
  const [orderingAnswers, setOrderingAnswers] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    activity.questions.forEach((q) => {
      if (q.type === 'ordering' && q.itemsToOrder) {
        // Deterministic initial shuffle different from sorted order when >= 2 items
        const copy = [...q.itemsToOrder];
        if (copy.length >= 2) {
          const first = copy.shift()!;
          copy.push(first);
        }
        initial[q.id] = copy;
      }
    });
    return initial;
  });
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [reviewedCards, setReviewedCards] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [lastSavedResult, setLastSavedResult] = useState<{ correct: number; total: number; percentage: number; savedAt: string } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(`it-platform-activity-${activity.id}`);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  const gradableQuestions = useMemo(
    () => activity.questions.filter((q) => q.type !== 'flashcard'),
    [activity.questions],
  );

  const isQuestionCorrect = (q: ActivityQuestion): boolean => {
    if (q.type === 'mcq' || q.type === 'true_false') {
      return (answers[q.id] || '') === (q.correctAnswer || '');
    }
    if (q.type === 'fill_blank') {
      const userVal = normalizeArabicText(answers[q.id] || '');
      if (!userVal) return false;
      const accepted = [q.correctAnswer || '', ...(q.acceptedAnswers || [])]
        .filter(Boolean)
        .map(normalizeArabicText);
      return accepted.includes(userVal);
    }
    if (q.type === 'matching' && q.pairs) {
      const userPairs = matchingAnswers[q.id] || {};
      return q.pairs.every((pair) => userPairs[pair.id] === pair.match);
    }
    if (q.type === 'ordering' && q.itemsToOrder) {
      const userOrder = orderingAnswers[q.id] || [];
      return (
        userOrder.length === q.itemsToOrder.length &&
        q.itemsToOrder.every((item, idx) => userOrder[idx] === item)
      );
    }
    return Boolean(reviewedCards[q.id]);
  };

  const scoreSummary = useMemo(() => {
    const total = gradableQuestions.length;
    if (total === 0) {
      const cardCount = activity.questions.length;
      const done = activity.questions.filter((q) => reviewedCards[q.id]).length;
      const pct = cardCount > 0 ? Math.round((done / cardCount) * 100) : 0;
      return { correct: done, total: cardCount, percentage: pct, isFlashcardsOnly: true };
    }
    const correct = gradableQuestions.filter(isQuestionCorrect).length;
    const percentage = Math.round((correct / total) * 100);
    return { correct, total, percentage, isFlashcardsOnly: false };
  }, [gradableQuestions, activity.questions, answers, matchingAnswers, orderingAnswers, reviewedCards]);

  useEffect(() => {
    if (!submitted) return;
    const result = {
      correct: scoreSummary.correct,
      total: scoreSummary.total,
      percentage: scoreSummary.percentage,
      savedAt: new Date().toISOString(),
    };
    setLastSavedResult(result);
    try { window.localStorage.setItem(`it-platform-activity-${activity.id}`, JSON.stringify(result)); } catch { /* local history is optional */ }
  }, [submitted, activity.id, scoreSummary.correct, scoreSummary.total, scoreSummary.percentage]);

  const moveOrderItem = (questionId: string, index: number, direction: -1 | 1) => {
    if (submitted) return;
    setOrderingAnswers((prev) => {
      const current = [...(prev[questionId] || [])];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return prev;
      [current[index], current[targetIndex]] = [current[targetIndex], current[index]];
      return { ...prev, [questionId]: current };
    });
  };

  const handleReset = () => {
    setAnswers({});
    setMatchingAnswers({});
    setReviewedCards({});
    setFlippedCards({});
    setSubmitted(false);
    const resetOrders: Record<string, string[]> = {};
    activity.questions.forEach((q) => {
      if (q.type === 'ordering' && q.itemsToOrder) {
        const copy = [...q.itemsToOrder];
        if (copy.length >= 2) {
          const first = copy.shift()!;
          copy.push(first);
        }
        resetOrders[q.id] = copy;
      }
    });
    setOrderingAnswers(resetOrders);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>نشاط تفاعلي للتقييم الذاتي</span>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {activity.title}
          </h3>
          {activity.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400">{activity.description}</p>
          )}
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          عدد الفقرات: {activity.questions.length}
        </div>
      </div>

      {lastSavedResult && !submitted && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-emerald-800 dark:text-emerald-300"><strong>آخر نتيجة على هذا الجهاز:</strong> {lastSavedResult.correct} من {lastSavedResult.total} ({lastSavedResult.percentage}%)</div>
          <span className="text-[10px] text-emerald-700/70 dark:text-emerald-400/70">{new Date(lastSavedResult.savedAt).toLocaleDateString('ar-LY')}</span>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {activity.questions.map((q, index) => {
          const correct = isQuestionCorrect(q);

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                  <span className="tabular-nums text-sky-700 dark:text-sky-400 ml-2">
                    {index + 1}.
                  </span>
                  {q.prompt}
                </h4>

                {submitted && q.type !== 'flashcard' && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                      correct
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {correct ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>إجابة صحيحة</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>تحتاج مراجعة</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* MCQ */}
              {q.type === 'mcq' && q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt;
                    const isRightOpt = submitted && opt === q.correctAnswer;
                    const isWrongSelected = submitted && selected && opt !== q.correctAnswer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`text-right px-4 py-3 min-h-[44px] rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                          isRightOpt
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                            : isWrongSelected
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                              : selected
                                ? 'border-[#0F2942] dark:border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-[#0F2942] dark:text-white font-bold'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* True / False */}
              {q.type === 'true_false' && (
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {['صح', 'خطأ'].map((opt) => {
                    const selected = answers[q.id] === opt;
                    const isRightOpt = submitted && opt === q.correctAnswer;
                    const isWrongSelected = submitted && selected && opt !== q.correctAnswer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`px-4 py-3 min-h-[44px] rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                          isRightOpt
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                            : isWrongSelected
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                              : selected
                                ? 'border-[#0F2942] dark:border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-[#0F2942] dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Fill in the blank */}
              {q.type === 'fill_blank' && (
                <div className="space-y-2 max-w-lg">
                  <input
                    type="text"
                    disabled={submitted}
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="اكتب الإجابة هنا..."
                    className="w-full px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600"
                  />
                  {submitted && !correct && q.correctAnswer && (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      الإجابة الصحيحة: {q.correctAnswer}
                    </p>
                  )}
                </div>
              )}

              {/* Matching */}
              {q.type === 'matching' && q.pairs && (
                <div className="space-y-2.5">
                  {q.pairs.map((pair) => {
                    const currentVal = matchingAnswers[q.id]?.[pair.id] || '';
                    const matchOptions = q.pairs!.map((p) => p.match);
                    return (
                      <div
                        key={pair.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                      >
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {pair.prompt}
                        </span>
                        <select
                          disabled={submitted}
                          value={currentVal}
                          onChange={(e) =>
                            setMatchingAnswers((prev) => ({
                              ...prev,
                              [q.id]: { ...(prev[q.id] || {}), [pair.id]: e.target.value },
                            }))
                          }
                          aria-label={`اختر المطابقة لـ ${pair.prompt}`}
                          className="px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                        >
                          <option value="">اختر المطابقة المناسبة...</option>
                          {matchOptions.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                  {submitted && !correct && (
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 space-y-1 pt-1">
                      <span className="font-bold">المطابقة الصحيحة:</span>
                      {q.pairs.map((p) => (
                        <div key={p.id}>
                          {p.prompt} ← {p.match}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Ordering */}
              {q.type === 'ordering' && q.itemsToOrder && (
                <div className="space-y-2">
                  {(orderingAnswers[q.id] || q.itemsToOrder).map((item, idx, arr) => (
                    <div
                      key={`${item}-${idx}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <div className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                        <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold tabular-nums flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={submitted || idx === 0}
                          onClick={() => moveOrderItem(q.id, idx, -1)}
                          aria-label="تحريك للأعلى"
                          className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={submitted || idx === arr.length - 1}
                          onClick={() => moveOrderItem(q.id, idx, 1)}
                          aria-label="تحريك للأسفل"
                          className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {submitted && !correct && (
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 pt-1">
                      <span className="font-bold">الترتيب الصحيح: </span>
                      {q.itemsToOrder.join(' ← ')}
                    </div>
                  )}
                </div>
              )}

              {/* Flashcard */}
              {q.type === 'flashcard' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFlippedCards((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="w-full text-right p-5 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 hover:border-sky-400 transition-colors cursor-pointer space-y-2"
                  >
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {flippedCards[q.id] ? 'الإجابة / التعريف (اضغط للرجوع)' : 'اضغط لعرض الإجابة'}
                    </div>
                    <div className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200">
                      {flippedCards[q.id] ? q.flashcardBack || '—' : q.prompt}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReviewedCards((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      reviewedCards[q.id]
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{reviewedCards[q.id] ? 'تمت المراجعة' : 'تحديد كمراجَع'}</span>
                  </button>
                </div>
              )}

              {/* Feedback */}
              {submitted && q.feedback && (
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                  <strong className="text-slate-900 dark:text-white">ملاحظة: </strong>
                  {q.feedback}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Results & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
        {submitted ? (
          <div className="flex flex-wrap items-center gap-4">
            <div className="font-display text-lg font-bold text-[#0F2942] dark:text-white tabular-nums">
              النتيجة: {scoreSummary.correct} من {scoreSummary.total} ({scoreSummary.percentage}%)
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>تصحيح الإجابات وعرض النتيجة</span>
          </button>
        )}
      </div>
      <p className="text-[10px] text-slate-400">تُحفظ آخر نتيجة لهذا النشاط على هذا الجهاز فقط، ولا تُرسل إلى قاعدة بيانات المنصة.</p>
    </div>
  );
}
