import React from 'react';
import { MdMenu } from 'react-icons/md';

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

      {/* Actions removed per user request */}
    </header>
  );
}
