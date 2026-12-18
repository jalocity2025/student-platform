import { ExternalPortalView } from '../components/ExternalPortalView';
import { usePlatform } from '../context/PlatformContext';

interface ExternalPortalPageProps {
  portal: 'quizzes' | 'exams';
}

export function ExternalPortalPage({ portal }: ExternalPortalPageProps) {
  const { externalLinks } = usePlatform();

  if (portal === 'quizzes') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <ExternalPortalView
          title="الاختبارات والمراجعة – الثالث العلمي"
          subtitle="تطبيق تفاعلي مستقل مخصص لأسئلة واختبارات ومراجعة مادة تقنية المعلومات لطلاب الصف الثالث العلمي. يعمل بكامل وظائفه دون تغيير آلية عمله أو قاعدة بياناته."
          url={externalLinks.quizzesReviewUrl}
          primaryButtonLabel="بدء المراجعة"
          accent="scientific"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <ExternalPortalView
        title="الامتحانات الشهرية"
        subtitle="بوابة الدخول إلى صفحة الامتحانات الشهرية الجاهزة لمتابعة التقييم الدوري لطلاب الصف الثالث الثانوي، مع إمكانية الفتح داخل المنصة أو في تبويب مستقل."
        url={externalLinks.monthlyExamsUrl}
        primaryButtonLabel="دخول الامتحانات"
        accent="primary"
        autoOpenFrame={true}
      />
    </div>
  );
}
