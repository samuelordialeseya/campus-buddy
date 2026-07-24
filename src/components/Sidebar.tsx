import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard, MdAssignment, MdListAlt, MdAnnouncement, MdSettings, MdGroup, MdMenuBook, MdMap, MdFolder, MdCalendarMonth } from 'react-icons/md';


import { useApp } from '../context/useApp';

export function Sidebar({
  openSettings,
  signOut,
}: {
  openSettings: () => void;
  signOut: () => void;
}) {
  const { blockCode, memberCount, role, userName } = useApp();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <MdDashboard size={22} /> },
    { to: '/homework', label: 'Homework', icon: <MdAssignment size={22} /> },
    { to: '/tasks', label: 'Tasks', icon: <MdListAlt size={22} /> },
    { to: '/announcements', label: 'Announcements', icon: <MdAnnouncement size={22} /> },
    { to: '/members', label: 'Members', icon: <MdGroup size={22} /> },
    { to: '/subjects', label: 'Subjects', icon: <MdMenuBook size={22} /> },
    { to: '/files', label: 'Files', icon: <MdFolder size={22} /> },
    { to: '/calendar', label: 'Calendar', icon: <MdCalendarMonth size={22} /> },
  ];

  const roleLabel =
    role === 'rep' ? 'Block Rep' : role === 'officer' ? 'Officer' : 'Member';

  return (
    <aside className="cb-sidebar">
      {/* Block info header */}
      <div className="cb-sidebar__header">
        <div className="cb-sidebar__logo">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2L22 7.7735L12 13.547L2 7.7735L12 2ZM12 4.3094L4.8541 8.2735L12 12.2376L19.1459 8.2735L12 4.3094Z" fill="currentColor"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M22 16.2265L12 22L2 16.2265V10.453L4 9.34315V14.5L12 18.9431L20 14.5V9.34315L22 10.453V16.2265Z" fill="currentColor"/>
          </svg>
        </div>
        {blockCode && (
          <div className="cb-sidebar__block-info">
            <span className="cb-sidebar__block-name">{blockCode}</span>
            <span className="cb-sidebar__block-meta">{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <nav className="cb-sidebar__nav">
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            end={to === '/'}
            className={({ isActive }) => `cb-sidebar__link ${isActive ? 'cb-sidebar__link--active' : ''}`}
          >
            <span className="cb-sidebar__icon">{icon}</span>
            <span className="cb-sidebar__label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="cb-sidebar__footer">
        {/* User info */}
        <div className="cb-sidebar__user-info">
          <div className="cb-sidebar__avatar">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userName)}`} alt={userName} />
          </div>
          <div className="cb-sidebar__user-text">
            <span className="cb-sidebar__user-name">{userName}</span>
            <span className="cb-sidebar__user-role">{roleLabel}</span>
          </div>
        </div>
        <div className="cb-sidebar__footer-actions">
          <button className="cb-sidebar__action" onClick={openSettings} title="Settings">
            <MdSettings size={20} />
          </button>
        </div>
      </div>
    </aside>
  );
}
