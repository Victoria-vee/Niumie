import { useState } from 'react';
import WelcomeSection from '../components/dashboard/WelcomeSection';
import OverviewCards from '../components/dashboard/OverviewCards';
import TodaysTasks from '../components/dashboard/TodaysTasks';
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines';
import {
  INITIAL_HABITS,
  UPCOMING_DEADLINES,
} from '../data/dashboardData';
import { getTodayISO } from '../utils/taskUtils';

export default function Dashboard({
  user,
  tasks,
  goals,
  onToggleTask,
  onAddQuickTask,
  onNavigate,
}) {
  const [addFormOpen, setAddFormOpen] = useState(false);

  const todayISO = getTodayISO();
  const tasksRemaining = tasks.filter(
    (task) => !task.completed && task.dueDate === todayISO
  ).length;
  const habitsCompleted = INITIAL_HABITS.filter(
    (habit) => habit.completedToday
  ).length;
  const totalHabits = INITIAL_HABITS.length;
  const activeGoalsCount = goals.filter((goal) => goal.status === 'active').length;

  const handleQuickAddTask = () => {
    setAddFormOpen(true);
    const taskSection = document.getElementById('todays-tasks');
    if (taskSection) {
      taskSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Welcome section */}
      <WelcomeSection
        firstName={user.firstName}
        tasksRemaining={tasksRemaining}
        habitsCompleted={habitsCompleted}
        totalHabits={totalHabits}
        onQuickAddTask={handleQuickAddTask}
      />

      {/* 2. Three compact overview cards */}
      <OverviewCards
        tasksRemaining={tasksRemaining}
        habitsCompleted={habitsCompleted}
        totalHabits={totalHabits}
        activeGoalsCount={activeGoalsCount}
        onOpenGoals={() => onNavigate('goals')}
      />

      {/* 3. Today's Tasks & 4. Upcoming Deadlines */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <TodaysTasks
            tasks={tasks}
            onToggleTask={onToggleTask}
            onAddTask={onAddQuickTask}
            onViewAll={() => onNavigate('tasks')}
            addFormOpen={addFormOpen}
            onSetAddFormOpen={setAddFormOpen}
          />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <UpcomingDeadlines deadlines={UPCOMING_DEADLINES} />
        </div>
      </div>
    </div>
  );
}
