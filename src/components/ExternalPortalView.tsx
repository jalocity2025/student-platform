import { useState } from 'react';
import { ArrowRight, ExternalLink, Maximize2, Minimize2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ExternalPortalViewProps {
  title: string;
  subtitle: string;
  url: string;
  primaryButtonLabel: string;
  accent?: 'scientific' | 'literary' | 'primary';
  autoOpenFrame?: boolean;
}

export function ExternalPortalView({
  title,
  subtitle,
  url,
  primaryButtonLabel,
  accent = 'primary',
  autoOpenFrame = false,
}: ExternalPortalViewProps) {
  const [showFrame, setShowFrame] = useState(autoOpenFrame);
  const [isExpanded, setIsExpanded] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState(false);

  const buttonAccentClass =
    accent === 'literary'
      ? 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white'
      : 'bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              بوابة متكاملة · تطبيق خارجي مستقل
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
              {title}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowFrame(true);
                setFrameLoaded(false);
              }}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${buttonAccentClass}`}
            >
              <span>{showFrame ? 'إعادة تحميل العرض داخل المنصة' : primaryButtonLabel}</span>
            </button>

            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>فتح في نافذة مستقلة</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى المنصة</span>
            </Link>
          </div>
        </div>
      </div>

      {showFrame && (
        <div
          className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-all ${
            isExpanded ? 'fixed inset-4 z-50 shadow-2xl flex flex-col' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 truncate">
              <span className="font-semibold text-slate-900 dark:text-slate-200">{title}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num truncate" dir="ltr">
                {url}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isExpanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تصغير العرض</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ملء الشاشة</span>
                  </>
                )}
              </button>

              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#0F2942] dark:bg-sky-600 text-xs font-medium text-white hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span>فتح مباشرة</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {!frameLoaded && (
            <div className="px-4 py-3 bg-sky-50 dark:bg-sky-950/40 border-b border-sky-100 dark:border-sky-900/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>
                  يتم الآن تحميل الصفحة الخارجية داخل المنصة. إذا لم تظهر بسبب قيود المتصفح، اضغط على «فتح في نافذة مستقلة».
                </span>
              </div>
            </div>
          )}

          <div className={isExpanded ? 'flex-1 w-full bg-white' : 'w-full h-[72vh] min-h-[520px] bg-white'}>
            <iframe
              src={url}
              title={title}
              className="w-full h-full border-0"
              onLoad={() => setFrameLoaded(true)}
              loading="lazy"
            />
          </div>
        </div>
      )}
    </div>
  );
}
