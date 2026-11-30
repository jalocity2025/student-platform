import { FileText, ExternalLink, Download, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../context/PlatformContext';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';

export function QuestionBankPage() {
  const { externalLinks } = usePlatform();
  const pdfUrl = externalLinks.questionBankPdfUrl;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              القسم العلمي · مادة تقنية المعلومات
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white text-balance">
              مذكرة أسئلة تقنية المعلومات – الثالث العلمي
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {externalLinks.questionBankDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {pdfUrl ? (
              <>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>عرض المذكرة</span>
                </a>
                <a
                  href={pdfUrl}
                  download
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>تحميل PDF</span>
                </a>
              </>
            ) : null}

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى المنصة</span>
            </Link>
          </div>
        </div>
      </div>

      {!pdfUrl ? (
        <EmptyFirebaseSection
          title="رابط ملف المذكرة غير مضاف بعد"
          description="التزاماً بعدم وضع ملفات وهمية، سيتم جلب رابط ملف PDF الخاص بمذكرة الأسئلة وفهرس الفصول من إعدادات لوحة تحكم المعلم في Firebase فور إتمام الربط."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <FileText className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <span>معاينة المذكرة داخل الموقع</span>
          </div>
          <iframe
            src={pdfUrl}
            title="مذكرة أسئلة تقنية المعلومات – الثالث العلمي"
            className="w-full h-[75vh] min-h-[540px] border-0"
          />
        </div>
      )}
    </div>
  );
}
