import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import MyTasks from './pages/MyTasks';
import Goals from './pages/Goals';
import {
  CURRENT_USER,
  INITIAL_GOALS,
  INITIAL_LISTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TASKS,
  NAV_ITEMS,
} from './data/dashboardData';

export default function App() {
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [lists, setLists] = useState(INITIAL_LISTS);

  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeNav) ?? NAV_ITEMS[0];

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const handleNavigate = (navId) => {
    setActiveNav(navId);
  };

  // Goal handlers
  const handleAddGoal = (newGoal) => {
    setGoals((prev) => [newGoal, ...prev]);
  };

  const handleUpdateGoal = (updatedGoal) => {
    setGoals((prev) =>
      prev.map((goal) => (goal.id === updatedGoal.id ? updatedGoal : goal))
    );
  };

  const handleDeleteGoal = (goalId) => {
    setGoals((prev) => prev.filter((goal) => goal.id !== goalId));
    setTasks((prev) =>
      prev.map((task) =>
        task.goalId === goalId
          ? { ...task, goalId: null, milestoneId: null }
          : task
      )
    );
  };

  // Task handlers
  const handleSaveTask = (savedTask, isEdit) => {
    setTasks((prev) =>
      isEdit
        ? prev.map((task) => (task.id === savedTask.id ? savedTask : task))
        : [savedTask, ...prev]
    );
  };

  const handleAddQuickTask = ({ title, dueDate, dueTime }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      description: '',
      dueDate,
      dueTime,
      reminder: '',
      listId: null,
      goalId: null,
      milestoneId: null,
      completed: false,
      completedAt: null,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleTask = (taskId) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  // Custom list handlers
  const handleAddList = (name) => {
    const newList = {
      id: `list-${Date.now()}`,
      name,
    };
    setLists((prev) => [...prev, newList]);
  };

  const handleRenameList = (listId, name) => {
    setLists((prev) =>
      prev.map((list) => (list.id === listId ? { ...list, name } : list))
    );
  };

  const handleDeleteList = (listId) => {
    setLists((prev) => prev.filter((list) => list.id !== listId));
    setTasks((prev) =>
      prev.map((task) =>
        task.listId === listId ? { ...task, listId: null } : task
      )
    );
  };

  return (
    <div className="flex min-h-screen bg-parchment-light text-space-indigo">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          pageTitle={activeItem.label}
          activeNav={activeNav}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeNav === 'overview' ? (
            <Dashboard
              user={CURRENT_USER}
              tasks={tasks}
              goals={goals}
              onToggleTask={handleToggleTask}
              onAddQuickTask={handleAddQuickTask}
              onNavigate={handleNavigate}
            />
          ) : activeNav === 'tasks' ? (
            <MyTasks
              tasks={tasks}
              goals={goals}
              lists={lists}
              onSaveTask={handleSaveTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onAddList={handleAddList}
              onRenameList={handleRenameList}
              onDeleteList={handleDeleteList}
            />
          ) : activeNav === 'goals' ? (
            <Goals
              goals={goals}
              onAddGoal={handleAddGoal}
              onUpdateGoal={handleUpdateGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          ) : (
            <section
              aria-labelledby="section-placeholder-heading"
              className="mx-auto max-w-xl rounded-xl border border-border-soft bg-white p-8 text-center"
            >
              <p className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-lilac-ash">
                Coming next
              </p>
              <h2
                id="section-placeholder-heading"
                className="mt-2 font-heading text-2xl font-semibold tracking-[-0.02em] text-space-indigo"
              >
                {activeItem.label}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-dusty-grape">
                This page is planned for a future step. Head back to Overview,
                manage your daily actions in My Tasks, or plan your year in Goals.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate('overview')}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-space-indigo px-4 py-2.5 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape cursor-pointer"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="text-xs" aria-hidden="true" />
                <span>Back to Overview</span>
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
