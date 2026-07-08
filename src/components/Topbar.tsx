import React from 'react';
import { MdOutlineMailOutline, MdOutlineSearch, MdMenu } from 'react-icons/md';

interface TopbarProps {
  title: string;
  onMenuClick?: () => void;
}

export function Topbar({ title, onMenuClick }: TopbarProps) {
  return (
    <header className="cb-topbar">
      <div className="cb-topbar__left">
        {onMenuClick && (
          <button className="cb-icon-btn cb-icon-btn--solo" onClick={onMenuClick} aria-label="Menu">
            <MdMenu size={20} />
          </button>
        )}
        <h1 className="cb-topbar__title">
          {title}
        </h1>
      </div>

      <div className="cb-topbar__actions">
        <button className="cb-icon-btn cb-topbar__icon" aria-label="Messages">
          <MdOutlineMailOutline size={22} />
        </button>
        <button className="cb-icon-btn cb-topbar__icon" aria-label="Search">
          <MdOutlineSearch size={22} />
        </button>
        <div className="cb-topbar__avatar">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="User" />
        </div>
      </div>
    </header>
  );
}
