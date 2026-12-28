import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faCheckDouble,
  faGear,
  faSliders,
} from '@fortawesome/free-solid-svg-icons';
import {
  faBell,
  faCircleUser,
  faUser,
} from '@fortawesome/free-regular-svg-icons';

const ACCOUNT_MENU_ITEMS = [
  { id: 'profile', label: 'My Profile', icon: faCircleUser },
  { id: 'account', label: 'Account', icon: faSliders },
  { id: 'settings', label: 'Settings', icon: faGear },
];

export default function Header({
  pageTitle,
  activeNav,
  notifications,
  onMarkAllRead,
  onToggleMobileMenu,
  onNavigate,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-border-soft bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-soft text-space-indigo hover:bg-parchment/70 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <FontAwesomeIcon icon={faBars} className="text-sm" />
        </button>

        <h1 className="truncate font-heading text-lg font-semibold tracking-[-0.02em] text-space-indigo sm:text-xl">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : 'Notifications'
            }
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-dusty-grape transition-colors hover:bg-parchment/70 hover:text-space-indigo cursor-pointer"
          >
            <FontAwesomeIcon icon={faBell} className="text-[0.95rem]" />
            {unreadCount > 0 && (
              <span
                className="absolute right-2 top-2 h-2 w-2 rounded-full bg-almond-silk ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border-soft bg-white shadow-[0_8px_24px_rgba(34,34,59,0.08)]"
              role="region"
              aria-label="Notifications"
            >
              <div className="flex items-center justify-between border-b border-border-soft px-4 py-3">
                <span className="font-heading text-sm font-semibold text-space-indigo">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1.5 text-xs text-dusty-grape hover:text-space-indigo cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faCheckDouble} className="text-[0.7rem]" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <ul className="divide-y divide-border-soft/70">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-start gap-2.5 px-4 py-3 text-sm ${
                      item.read ? 'bg-white' : 'bg-parchment/40'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        item.read ? 'bg-lilac-ash/40' : 'bg-space-indigo'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.8125rem] leading-snug text-space-indigo">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-lilac-ash">{item.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User account menu dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              profileOpen || ['profile', 'account', 'settings'].includes(activeNav)
                ? 'border-space-indigo bg-parchment/70 text-space-indigo'
                : 'border-border-soft bg-white text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo'
            }`}
          >
            <FontAwesomeIcon icon={faUser} className="text-[0.9rem]" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 mt-2 w-48 rounded-xl border border-border-soft bg-white p-1.5 shadow-[0_8px_24px_rgba(34,34,59,0.08)]"
              role="menu"
              aria-label="Account menu"
            >
              {ACCOUNT_MENU_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigate(item.id);
                      setProfileOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-parchment font-heading font-medium text-space-indigo'
                        : 'text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo active:bg-parchment'
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={item.icon}
                      className={`w-4 text-center text-[0.85rem] ${
                        isActive ? 'text-space-indigo' : 'text-lilac-ash'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
