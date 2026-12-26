import { useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { useEvents } from './hooks/useEvents';
import { useReminders } from './hooks/useReminders';
import { fromDateStr, getTodayStr } from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { RightPanel } from './components/RightPanel';
import { EventModal } from './components/EventModal';
import { EventDetailModal } from './components/EventDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { CalendarPage } from './pages/CalendarPage';
import { TodayPage } from './pages/TodayPage';
import { UpcomingPage } from './pages/UpcomingPage';
import { AllEventsPage } from './pages/AllEventsPage';

function AppShell() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [view, setView] = useState('month');
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [prefillDate, setPrefillDate] = useState(getTodayStr());
  const [prefillTime, setPrefillTime] = useState('09:00');
  const [detailEvent, setDetailEvent] = useState(null);

  const {
    events,
    todayEvents,
    upcomingEvents,
    allEvents,
    loading,
    error,
    refresh,
    createEvent,
    updateEvent,
    deleteEvent,
  } = useEvents({ view, anchorDate, selectedCategory });

  const {
    toasts,
    dismissToast,
    notificationPermission,
    requestNotificationPermission,
  } = useReminders(allEvents.length);

  function openCreateModal(dateStr = getTodayStr(), timeStr = '09:00') {
    setEditingEvent(null);
    setPrefillDate(dateStr);
    setPrefillTime(timeStr);
    setEventModalOpen(true);
  }

  function openEditModal(ev) {
    setDetailEvent(null);
    setEditingEvent(ev);
    setEventModalOpen(true);
  }

  async function handleSaveEvent(payload, existingId) {
    if (existingId) {
      await updateEvent(existingId, payload);
    } else {
      await createEvent(payload);
    }
  }

  function handleJumpToEvent(ev) {
    setAnchorDate(fromDateStr(ev.date));
    setView('day');
    navigate('/');
    setDetailEvent(ev);
  }

  return (
    <div className="app-shell">
      {(sidebarOpen || rightPanelOpen) && (
        <div
          className="drawer-backdrop"
          onClick={() => {
            setSidebarOpen(false);
            setRightPanelOpen(false);
          }}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onAddEvent={() => openCreateModal()}
      />

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSidebar={() => setSidebarOpen(true)}
        onOpenRightPanel={() => setRightPanelOpen(true)}
        onJumpToEvent={handleJumpToEvent}
      />

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <CalendarPage
                view={view}
                onChangeView={setView}
                anchorDate={anchorDate}
                onChangeAnchorDate={setAnchorDate}
                events={events}
                loading={loading}
                error={error}
                onRetry={refresh}
                onSelectSlot={(dateStr, timeStr) =>
                  openCreateModal(dateStr, timeStr)
                }
                onSelectEvent={(ev) => setDetailEvent(ev)}
              />
            }
          />
          <Route
            path="/today"
            element={
              <TodayPage
                events={todayEvents}
                loading={loading}
                error={error}
                onRetry={refresh}
                onSelectEvent={(ev) => setDetailEvent(ev)}
              />
            }
          />
          <Route
            path="/upcoming"
            element={
              <UpcomingPage
                events={upcomingEvents}
                loading={loading}
                error={error}
                onRetry={refresh}
                onSelectEvent={(ev) => setDetailEvent(ev)}
              />
            }
          />
          <Route
            path="/all"
            element={
              <AllEventsPage
                events={allEvents}
                loading={loading}
                error={error}
                selectedCategory={selectedCategory}
                onRetry={refresh}
                onSelectEvent={(ev) => setDetailEvent(ev)}
              />
            }
          />
        </Routes>
      </main>

      <RightPanel
        isOpen={rightPanelOpen}
        onClose={() => setRightPanelOpen(false)}
        todayEvents={todayEvents}
        upcomingEvents={upcomingEvents}
        onSelectEvent={(ev) => setDetailEvent(ev)}
      />

      <EventModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        prefillDate={prefillDate}
        prefillTime={prefillTime}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <EventDetailModal
        event={detailEvent}
        onClose={() => setDetailEvent(null)}
        onEdit={openEditModal}
        onDelete={deleteEvent}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        notificationPermission={notificationPermission}
        onRequestPermission={requestNotificationPermission}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
