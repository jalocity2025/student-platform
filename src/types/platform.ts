export type TrackId = 'scientific' | 'literary';

export type NotificationTarget = 'all' | 'scientific' | 'literary';

export type NotificationType =
  | 'monthly_exam_schedule'
  | 'quiz_schedule'
  | 'homework_due'
  | 'notebook_due'
  | 'school_activity'
  | 'new_lesson'
  | 'new_summary'
  | 'new_video'
  | 'new_question_bank'
  | 'new_page_link'
  | 'general_announcement'
  | 'important_instructions';

export type NotificationPriority = 'normal' | 'important' | 'urgent';

export interface PlatformSection {
  id: TrackId;
  name: string;
  description: string;
  accentColor: string;
}

export interface Chapter {
  id: string;
  sectionId: TrackId;
  order: number;
  title: string;
  description: string;
  reviewNotes?: string;
  reviewUrl?: string;
  isPublished: boolean;
}

export interface LessonAttachment {
  title: string;
  url: string;
  type: 'pdf' | 'file' | 'link';
}

export interface Lesson {
  id: string;
  sectionId: TrackId;
  chapterId: string;
  order: number;
  title: string;
  content: string;
  summaryText?: string;
  videoUrl?: string;
  activityId?: string;
  attachments?: LessonAttachment[];
  isPublished: boolean;
  updatedAt?: string;
}

export interface SummaryItem {
  id: string;
  sectionId: TrackId;
  chapterId: string;
  lessonId?: string;
  title: string;
  description: string;
  fileUrl?: string;
  isPublished: boolean;
  createdAt?: string;
}

export type ActivityQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'ordering'
  | 'flashcard';

export interface MatchingPair {
  id: string;
  prompt: string;
  match: string;
}

export interface ActivityQuestion {
  id: string;
  type: ActivityQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  pairs?: MatchingPair[];
  itemsToOrder?: string[];
  flashcardBack?: string;
  feedback?: string;
}

export interface InteractiveActivity {
  id: string;
  sectionId: TrackId;
  chapterId: string;
  lessonId?: string;
  title: string;
  description: string;
  questions: ActivityQuestion[];
  isPublished: boolean;
}

export type SchoolActivityCategory =
  | 'scientific'
  | 'cultural'
  | 'competitions'
  | 'exhibitions'
  | 'technical'
  | 'student_works';

export interface SchoolActivity {
  id: string;
  title: string;
  category: SchoolActivityCategory;
  date: string;
  shortDescription: string;
  fullReport?: string;
  coverImageUrl?: string;
  galleryImages?: string[];
  isPublished: boolean;
}

export interface PlatformNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  targetSection: NotificationTarget;
  publishedDate: string;
  publishedTime: string;
  expiresAt?: string;
  actionDate?: string;
  linkUrl?: string;
  imageUrl?: string;
  status: 'active' | 'archived';
  priority: NotificationPriority;
  isPinned: boolean;
  source?: 'legacy' | 'platform';
}

export interface ExternalLinksSettings {
  scientificVideosUrl: string;
  literaryVideosUrl: string;
  quizzesReviewUrl: string;
  monthlyExamsUrl: string;
  questionBankPdfUrl: string;
  questionBankDescription: string;
  questionBankChapters?: string[];
}
