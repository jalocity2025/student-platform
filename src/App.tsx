import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PlatformProvider } from './context/PlatformContext';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { TrackPage } from './pages/TrackPage';
import { LessonPage } from './pages/LessonPage';
import { VideosPage } from './pages/VideosPage';
import { ExternalPortalPage } from './pages/ExternalPortalPage';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { SchoolActivitiesPage } from './pages/SchoolActivitiesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SearchPage } from './pages/SearchPage';
import { AboutPage } from './pages/AboutPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

export default function App() {
  return (
    <ThemeProvider>
      <PlatformProvider>
        <HashRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/scientific" element={<TrackPage track="scientific" />} />
              <Route path="/literary" element={<TrackPage track="literary" />} />
              <Route path="/lesson/:track/:lessonId" element={<LessonPage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/quizzes" element={<ExternalPortalPage portal="quizzes" />} />
              <Route path="/exams" element={<ExternalPortalPage portal="exams" />} />
              <Route path="/question-bank" element={<QuestionBankPage />} />
              <Route path="/activities" element={<SchoolActivitiesPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/admin" element={<AdminPortalPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </HashRouter>
      </PlatformProvider>
    </ThemeProvider>
  );
}
