import type { ExternalLinksSettings, NotificationType, SchoolActivityCategory } from '../types/platform';

export const PLATFORM_IDENTITY = {
  name: 'منصة تقنية المعلومات التعليمية',
  shortName: 'تقنية المعلومات',
  subject: 'تقنية المعلومات',
  grade: 'الصف الثالث الثانوي',
  sectionsLabel: 'القسم العلمي والأدبي',
  teacherName: 'محمد عيادة',
  schoolName: 'ثانوية صلاح الدين جالو',
  country: 'ليبيا',
  slogan: 'تقنية المعلومات – نتعلم، نتفاعل، ونبدع',
  heroTitle: 'أهلاً بكم في منصة تقنية المعلومات التعليمية.',
  heroSubtitle:
    'كل ما يحتاجه طالب الصف الثالث الثانوي للتعلم والمراجعة والتفوق في مادة تقنية المعلومات، في مكان واحد.',
  githubRepoName: 'student-platform',
  expectedGithubPagesUrl: 'https://jalocity2025.github.io/student-platform/',
} as const;

export const DEFAULT_EXTERNAL_LINKS: ExternalLinksSettings = {
  scientificVideosUrl: 'https://jalocity2025.github.io/test2026/avedios.html',
  literaryVideosUrl: 'https://jalocity2025.github.io/test2026/adby_vedios.html',
  quizzesReviewUrl: 'https://jalocity2025.github.io/quiz-test',
  monthlyExamsUrl: 'https://jalocity2025.github.io/tests/',
  questionBankPdfUrl: '',
  questionBankDescription:
    'مذكرة شاملة لأسئلة وتدريبات مادة تقنية المعلومات لطلاب الصف الثالث الثانوي (القسم العلمي)، منظمة حسب فصول المنهج الدراسي.',
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  monthly_exam_schedule: 'مواعيد الامتحانات الشهرية',
  quiz_schedule: 'مواعيد الاختبارات',
  homework_due: 'التنبيه بتسليم التمارين',
  notebook_due: 'التنبيه بتسليم الكراس',
  school_activity: 'الإعلان عن نشاط مدرسي',
  new_lesson: 'الإعلان عن درس جديد',
  new_summary: 'الإعلان عن ملخص جديد',
  new_video: 'الإعلان عن فيديو جديد',
  new_question_bank: 'الإعلان عن مذكرة جديدة',
  new_page_link: 'نشر رابط صفحة جديدة',
  general_announcement: 'إعلانات عامة',
  important_instructions: 'تعليمات مهمة للطلاب',
};

export const SCHOOL_ACTIVITY_CATEGORY_LABELS: Record<SchoolActivityCategory, string> = {
  scientific: 'النشاطات العلمية',
  cultural: 'النشاطات الثقافية',
  competitions: 'المسابقات',
  exhibitions: 'المعارض',
  technical: 'النشاطات التقنية',
  student_works: 'مشاركات الطلاب',
};
