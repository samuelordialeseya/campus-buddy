import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard, MdAssignment, MdListAlt, MdAnnouncement, MdSmartToy, MdSettings } from 'react-icons/md';

export function Sidebar({
  openSettings,
  signOut,
}: {
  openSettings: () => void;
  signOut: () => void;
}) {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: <MdDashboard size={22} /> },
    { to: '/homework', label: 'Homework', icon: <MdAssignment size={22} /> },
    { to: '/tasks', label: 'Tasks', icon: <MdListAlt size={22} /> },
    { to: '/announcements', label: 'Announcements', icon: <MdAnnouncement size={22} /> },
    { to: '/assistant', label: 'AI Assistant', icon: <MdSmartToy size={22} /> },
  ];

  return (
    <aside className="cb-sidebar">
      <div className="cb-sidebar__header">
        <div className="cb-sidebar__logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2L22 7.7735L12 13.547L2 7.7735L12 2ZM12 4.3094L4.8541 8.2735L12 12.2376L19.1459 8.2735L12 4.3094Z" fill="currentColor"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M22 16.2265L12 22L2 16.2265V10.453L4 9.34315V14.5L12 18.9431L20 14.5V9.34315L22 10.453V16.2265Z" fill="currentColor"/>
          </svg>
        </div>
      </div>
      <nav className="cb-sidebar__nav">
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={({ isActive }) => `cb-sidebar__link ${isActive ? 'cb-sidebar__link--active' : ''}`}
          >
            <span className="cb-sidebar__icon">{icon}</span>
          </NavLink>
        ))}
      </nav>
      <div className="cb-sidebar__footer">
        <button className="cb-sidebar__action" onClick={openSettings} title="Settings">
          <MdSettings size={22} />
        </button>
        <button className="cb-sidebar__action" onClick={signOut} title="Sign out">
          <div className="cb-sidebar__avatar">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sam" alt="User" />
          </div>
        </button>
      </div>
    </aside>
  );
}
