import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NotebookProvider } from './context/NotebookContext';
import { Base } from './layouts/Base';
import { HomePage } from './pages/HomePage';
import { NotebookView } from './pages/NotebookView';
import { NewNotebookPage } from './pages/NewNotebookPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SettingsPage } from './pages/SettingsPage';
import { RoutinePage } from './pages/RoutinePage';
import { StatsPage } from './pages/StatsPage';
import { HabitDetailPage } from './pages/HabitDetailPage';
import { NotebooksPage } from './pages/NotebooksPage';
import { NotesPage } from './pages/NotesPage';
import { TasksPage } from './pages/TasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { DrivePage } from './pages/DrivePage';
import { HealthPage } from './pages/HealthPage';
import { SleepPage } from './pages/SleepPage';
import { WeightPage } from './pages/WeightPage';
import { HydrationPage } from './pages/HydrationPage';
import { ReportsPage } from './pages/ReportsPage';
import { ActivityPage } from './pages/ActivityPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { WealthPage } from './pages/WealthPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { NutritionDatabasePage } from './pages/NutritionDatabasePage';
import { JournalPage } from './pages/JournalPage';
import { JournalDetailPage } from './pages/JournalDetailPage';
import { JournalEditorPage } from './pages/JournalEditorPage';
import { PreparationPage } from './pages/PreparationPage';
import { PreparationDetailPage } from './pages/PreparationDetailPage';
import { PreparationTestPage } from './pages/PreparationTestPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <NotebookProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Base />}>
              <Route index element={<HomePage />} />
              <Route path="notebook/:id" element={<NotebookView />} />
              <Route path="new-notebook" element={<NewNotebookPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="routines" element={<RoutinePage />} />
              <Route path="stats" element={<StatsPage />} />
              <Route path="habits/:habitId" element={<HabitDetailPage />} />
              <Route path="notebooks" element={<NotebooksPage />} />
              <Route path="notes" element={<NotesPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="health" element={<HealthPage />} />
              <Route path="health/sleep" element={<SleepPage />} />
              <Route path="health/weight" element={<WeightPage />} />
              <Route path="health/hydration" element={<HydrationPage />} />
              <Route path="health/reports" element={<ReportsPage />} />
              <Route path="health/activity" element={<ActivityPage />} />

              <Route path="wealth" element={<WealthPage />} />
              <Route path="meal-planner" element={<MealPlannerPage />} />
              <Route path="nutrition-database" element={<NutritionDatabasePage />} />
              <Route path="help" element={<HelpCenterPage />} />
              <Route path="feedback" element={<FeedbackPage />} />
              <Route path="drive" element={<DrivePage />} />
              <Route path="journal" element={<JournalPage />} />
              <Route path="journal/:id" element={<JournalDetailPage />} />
              <Route path="journal/:id/create" element={<JournalEditorPage />} />
              <Route path="journal/:id/edit/:itemId" element={<JournalEditorPage />} />
              <Route path="preparation" element={<PreparationPage />} />
              <Route path="preparation/:id" element={<PreparationDetailPage />} />
              <Route path="preparation/:id/test" element={<PreparationTestPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </NotebookProvider>
  );
}

export default App;
