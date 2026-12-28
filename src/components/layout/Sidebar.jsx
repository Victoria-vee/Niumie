import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse,
  faListCheck,
  faRepeat,
  faBullseye,
  faUserGroup,
  faBarsStaggered,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { NAV_ITEMS } from '../../data/dashboardData';

const NAV_ICONS = {
  overview: faHouse,
  tasks: faListCheck,
  habits: faRepeat,
  goals: faBullseye,
  friends: faUserGroup,
  activity: faBarsStaggered,
};

function BrandWordmark() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-space-indigo shrink-0"
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="7" cy="9" r="4.25" stroke="#f2e9e4" strokeWidth="1.75" />
          <circle cx="12.25" cy="9" r="3" fill="#c9ada7" />
        </svg>
      </span>
      <span className="font-heading text-[1.45rem] font-semibold tracking-[-0.04em] leading-none text-space-indigo">
        niumie
        <span className="text-almond-silk" aria-hidden="true">
          .
        </span>
      </span>
    </div>
  );
}

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
}) {
  const mainItems = NAV_ITEMS.filter((item) => item.group === 'main');

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (id) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const renderNavItem = (item) => {
    const isActive = activeNav === item.id;
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => handleNavigate(item.id)}
          aria-current={isActive ? 'page' : undefined}
          className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[0.9375rem] transition-colors duration-150 cursor-pointer ${
            isActive
              ? 'bg-space-indigo text-white'
              : 'text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo'
          }`}
        >
          <FontAwesomeIcon
            icon={NAV_ICONS[item.id]}
            className={`w-4 text-center text-[0.95rem] transition-colors ${
              isActive
                ? 'text-almond-silk'
                : 'text-lilac-ash group-hover:text-space-indigo'
            }`}
            aria-hidden="true"
          />
          <span className={isActive ? 'font-heading font-medium' : 'font-normal'}>
            {item.label}
          </span>
        </button>
      </li>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[72px] items-center justify-between px-5 border-b border-border-soft/70">
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-dusty-grape"
          aria-label="niumie home"
        >
          <BrandWordmark />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-dusty-grape hover:bg-parchment lg:hidden cursor-pointer"
          aria-label="Close navigation menu"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        <ul className="space-y-1">{mainItems.map(renderNavItem)}</ul>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-[248px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-border-soft bg-white">
        {sidebarContent}
      </aside>

      {/* Mobile / tablet drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-space-indigo/30 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[264px] max-w-[85vw] border-r border-border-soft bg-white">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
