import React, { useState, useEffect, useRef, type CSSProperties } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useAuth } from '../context/useAuth';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import Iridescence from './Iridescence';

export function Layout() {
  const { userName, setUserName, subjects, addSubject, removeSubject, dataReady } = useApp();
  const { signOut } = useAuth();
  const loc = useLocation();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const [newSubject, setNewSubject] = useState('');
  
  const [useIridescence, setUseIridescence] = useState(false);

  useEffect(() => {
    if (useIridescence) {
      document.body.classList.add('hide-shapes');
    } else {
      document.body.classList.remove('hide-shapes');
    }
  }, [useIridescence]);

  const openSettings = () => {
    setDraftName(userName);
    setSettingsOpen(true);
  };

  const saveSettings = () => {
    setUserName(draftName);
    setSettingsOpen(false);
  };

  return (
    <div className="cb-app">
      {useIridescence && (
        <Iridescence
          color={[0.9215686274509803,0.9254901960784314,0.8901960784313725]}
          mouseReact={false}
          amplitude={0.1}
          speed={0.7}
        />
      )}
      <button 
        onClick={() => setUseIridescence(!useIridescence)}
        style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, padding: '8px 16px', borderRadius: 8, background: '#333', color: 'white', border: '1px solid #555', cursor: 'pointer' }}
      >
        Toggle Iridescence
      </button>
      <div className="cb-shell">
        <Sidebar openSettings={openSettings} signOut={() => void signOut()} />
        <div className="flex-1 flex flex-col">
          <Topbar title={loc.pathname.replace('/', '') || 'Dashboard'} />
          <main className="cb-main cb-main--relative" key={loc.pathname}>
            {!dataReady && (
              <div className="cb-sync-overlay" role="status" aria-live="polite">
                <div className="cb-auth-splash__orb" />
              </div>
            )}
            <Outlet />
          </main>
        </div>
      </div>

      {settingsOpen && (
        <div className="cb-modal-backdrop" role="presentation" onClick={() => setSettingsOpen(false)}>
          <div
            className="cb-modal"
            role="dialog"
            aria-labelledby="settings-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="settings-title" className="cb-modal__title">
              Profile
            </h2>
            <label className="cb-field">
              <span>Display name</span>
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="cb-input"
                autoComplete="name"
              />
            </label>
            <div className="cb-settings-subjects">
              <span className="cb-settings-label">Subjects</span>
              <ul className="cb-subject-settings">
                {subjects.map((s) => (
                  <li key={s.id}>
                    <span>{s.name}</span>
                    <button
                      type="button"
                      className="cb-btn cb-btn--ghost cb-btn--sm"
                      onClick={() => removeSubject(s.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <div className="cb-subject-add">
                <input
                  className="cb-input"
                  placeholder="New subject name"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                />
                <button
                  type="button"
                  className="cb-btn cb-btn--ghost"
                  onClick={() => {
                    addSubject(newSubject);
                    setNewSubject('');
                  }}
                >
                  Add
                </button>
              </div>
            </div>
            <p className="cb-hint">
              Your profile, tasks and chat sync to your Firebase account.
            </p>
            <div className="cb-modal__actions">
              <button type="button" className="cb-btn cb-btn--ghost" onClick={() => setSettingsOpen(false)}>
                Cancel
              </button>
              <button type="button" className="cb-btn cb-btn--primary" onClick={saveSettings}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
