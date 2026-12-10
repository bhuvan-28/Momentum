import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Dashboard } from './components/dashboard/Dashboard';
import { HistoryCalendarView } from './components/history/HistoryCalendarView';
import { NewHabitModal } from './components/modals/NewHabitModal';
import { fetchHabits, fetchHabitLogs, toggleHabitLog, createHabit, deleteHabit } from './services/api';
import { formatLocalDate } from './utils/date';

function App() {
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const todayStr = formatLocalDate(new Date());

  // Fetch habits and logs from server
  const loadData = useCallback(async () => {
    try {
      const [fetchedHabits, fetchedLogs] = await Promise.allSettled([
        fetchHabits(),
        fetchHabitLogs()
      ]);

      if (fetchedHabits.status === 'fulfilled' && Array.isArray(fetchedHabits.value)) {
        // Map today's completion state to habits
        const todayLogs = fetchedLogs.status === 'fulfilled' && Array.isArray(fetchedLogs.value)
          ? fetchedLogs.value.filter(l => l.date === todayStr && l.completed)
          : [];
        const completedHabitIds = new Set(todayLogs.map(l => l.habit));

        const mappedHabits = fetchedHabits.value.map((h) => ({
          ...h,
          completed: completedHabitIds.has(h._id),
          streak: h.streak || 0,
        }));
        setHabits(mappedHabits);
      }

      if (fetchedLogs.status === 'fulfilled' && Array.isArray(fetchedLogs.value)) {
        setLogs(fetchedLogs.value);
      }
    } catch (err) {
      console.error('Failed to load data from server:', err);
    }
  }, [todayStr]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle habit toggle for today
  const handleToggleHabit = async (habit) => {
    const habitId = habit._id || habit.id;
    const newCompleted = !habit.completed;

    // Optimistic UI update
    setHabits(prev =>
      prev.map(h => {
        if ((h._id || h.id) === habitId) {
          const newStreak = newCompleted ? (h.streak || 0) + 1 : Math.max(0, (h.streak || 1) - 1);
          return { ...h, completed: newCompleted, streak: newStreak };
        }
        return h;
      })
    );

    try {
      await toggleHabitLog(habitId, todayStr);
      const updatedLogs = await fetchHabitLogs();
      if (Array.isArray(updatedLogs)) {
        setLogs(updatedLogs);
      }
    } catch (err) {
      console.warn('Backend sync failed, state retained in local session:', err.message);
    }
  };

  // Handle new habit submission
  const handleCreateHabit = async (habitData) => {
    try {
      const created = await createHabit(habitData);
      setHabits(prev => [
        { ...created, completed: false, streak: created.streak || 0 },
        ...prev
      ]);
    } catch {
      // If backend is unreachable, add locally
      const localHabit = {
        _id: 'local_' + Date.now(),
        title: habitData.title,
        description: habitData.description || '',
        category: habitData.category || 'Health & Fitness',
        frequency: habitData.frequency || 'Daily',
        time: habitData.time || '',
        completed: false,
        streak: 0,
      };
      setHabits(prev => [localHabit, ...prev]);
    }
  };

  // Handle deleting a habit
  const handleDeleteHabit = async (habit) => {
    const habitId = habit._id || habit.id;

    // Optimistic UI update
    setHabits(prev => prev.filter(h => (h._id || h.id) !== habitId));
    setLogs(prev => prev.filter(l => l.habit !== habitId));

    try {
      if (habitId && !String(habitId).startsWith('local_')) {
        await deleteHabit(habitId);
      }
    } catch (err) {
      console.warn('Backend delete failed, removed from local session:', err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col font-sans selection:bg-white selection:text-black">
      {/* Global Glassmorphic Header */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewHabitClick={() => setIsModalOpen(true)}
        streakCount={habits.reduce((max, h) => Math.max(max, h.streak || 0), 0)}
      />

      {/* Main Screen Content */}
      <div className="flex-1 flex flex-col">
        {activeTab === 'history' ? (
          <HistoryCalendarView habits={habits} logs={logs} />
        ) : (
          <Dashboard
            habits={habits}
            logs={logs}
            onToggleHabit={handleToggleHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        )}
      </div>

      {/* Global Minimal Footer */}
      <Footer />

      {/* New Habit Modal */}
      <NewHabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onHabitCreated={handleCreateHabit}
      />
    </div>
  );
}

export default App;