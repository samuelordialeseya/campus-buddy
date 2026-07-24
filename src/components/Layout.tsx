import React, { useState, useEffect, useRef, type CSSProperties } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useAuth } from '../context/useAuth';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import Iridescence from './Iridescence';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { getDb } from '../lib/firebase';
import { useRole } from '../hooks/useRole';
import { PageErrorBoundary } from './PageErrorBoundary';

const PAGE_TITLES: Record<string, string> = {
  '': 'Dashboard',
  'homework': 'Homework',
  'tasks': 'Tasks',
  'announcements': 'Announcements',
  'members': 'Members',
  'subjects': 'Subjects',
  'files': 'Files & Resources',
  'calendar': 'Calendar',
};

export function Layout() {
  const { userName, setUserName, subjects, addSubject, removeSubject, dataReady } = useApp();
  const { signOut } = useAuth();
  const loc = useLocation();

  const currentPath = loc.pathname.replace(/^\//, '');
  // These pages render their own rich page-level headers, so suppress the topbar title
  const rawTitle = PAGE_TITLES[currentPath] || (currentPath ? currentPath.charAt(0).toUpperCase() + currentPath.slice(1) : 'Dashboard');
  const suppressedRoutes = ['homework', 'announcements', 'members']
  const pageTitle = suppressedRoutes.includes(currentPath) ? '' : rawTitle;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const [newSubject, setNewSubject] = useState('');
  
  const { isRep } = useRole();
  const [blockData, setBlockData] = useState<any>(null);
  const [editBlock, setEditBlock] = useState(false);
  const [blockForm, setBlockForm] = useState<any>({});

  
  const [useIridescence, setUseIridescence] = useState(false);

  useEffect(() => {
    if (useIridescence) {
      document.body.classList.add('hide-shapes');
    } else {
      document.body.classList.remove('hide-shapes');
    }
  }, [useIridescence]);

  const openSettings = async () => {
    setDraftName(userName);
    if (useApp().activeBlockId) {
      const db = getDb();
      const bDoc = await getDoc(doc(db, 'blocks', useApp().activeBlockId!));
      if (bDoc.exists()) {
        setBlockData(bDoc.data());
        setBlockForm(bDoc.data());
      }
    }
    setSettingsOpen(true);
  };

  const saveSettings = async () => {
    setUserName(draftName);
    if (editBlock && isRep && useApp().activeBlockId) {
      const db = getDb();
      await updateDoc(doc(db, 'blocks', useApp().activeBlockId!), {
        course: blockForm.course,
        year: Number(blockForm.year),
        semester: Number(blockForm.semester),
        schoolYear: blockForm.schoolYear,
        adviser: blockForm.adviser || '',
      });
      setBlockData(blockForm);
    }
    setEditBlock(false);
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
      <div className="cb-shell">
        <Sidebar openSettings={openSettings} signOut={() => void signOut()} />
        <div className="flex-1 flex flex-col">
          <Topbar title={pageTitle} />
          <main className="cb-main cb-main--relative">
            {!dataReady && (
              <div className="cb-sync-overlay" role="status" aria-live="polite">
                <div className="cb-auth-splash__orb" />
              </div>
            )}
            <PageErrorBoundary key={loc.pathname}>
              <Outlet />
            </PageErrorBoundary>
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
            <h2 id="settings-title" className="cb-modal__title" style={{ borderBottom: '1px solid var(--cb-border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              Block Profile
            </h2>
            {blockData && (
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--cb-text-main)' }}>{blockData.blockCode}</h3>
                    <p style={{ margin: 0, color: 'var(--cb-text-muted)' }}>{blockData.memberCount} members</p>
                  </div>
                  {isRep && (
                    <button type="button" className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => setEditBlock(!editBlock)}>
                      {editBlock ? 'Cancel Edit' : 'Edit Info'}
                    </button>
                  )}
                </div>

                {editBlock && isRep ? (
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    <label className="cb-field">
                      <span>Course</span>
                      <input className="cb-input cb-input--sm" value={blockForm.course} onChange={e => setBlockForm({ ...blockForm, course: e.target.value })} />
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <label className="cb-field" style={{ flex: 1 }}>
                        <span>Year</span>
                        <input className="cb-input cb-input--sm" type="number" value={blockForm.year} onChange={e => setBlockForm({ ...blockForm, year: e.target.value })} />
                      </label>
                      <label className="cb-field" style={{ flex: 1 }}>
                        <span>Semester</span>
                        <input className="cb-input cb-input--sm" type="number" value={blockForm.semester} onChange={e => setBlockForm({ ...blockForm, semester: e.target.value })} />
                      </label>
                    </div>
                    <label className="cb-field">
                      <span>School Year</span>
                      <input className="cb-input cb-input--sm" value={blockForm.schoolYear} onChange={e => setBlockForm({ ...blockForm, schoolYear: e.target.value })} />
                    </label>
                    <label className="cb-field">
                      <span>Adviser</span>
                      <input className="cb-input cb-input--sm" value={blockForm.adviser || ''} onChange={e => setBlockForm({ ...blockForm, adviser: e.target.value })} />
                    </label>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--cb-text-main)' }}>
                    <div><strong>Course:</strong> {blockData.course}</div>
                    <div><strong>Adviser:</strong> {blockData.adviser || 'None'}</div>
                    <div><strong>Year/Sem:</strong> Yr {blockData.year} / Sem {blockData.semester}</div>
                    <div><strong>SY:</strong> {blockData.schoolYear}</div>
                  </div>
                )}

                {isRep && (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--cb-bg-tertiary)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--cb-text-muted)', marginBottom: '0.25rem' }}>Join Code</div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 'bold', letterSpacing: '2px', color: 'var(--cb-primary)' }}>{blockData.joinCode}</span>
                      <button type="button" className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => {
                        navigator.clipboard.writeText(blockData.joinCode);
                        alert('Copied to clipboard!');
                      }}>Copy</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <h2 className="cb-modal__title" style={{ borderBottom: '1px solid var(--cb-border)', paddingBottom: '0.5rem', marginBottom: '1rem', marginTop: '2rem' }}>
              Personal Settings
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
              <span className="cb-settings-label">Subjects (deprecated, use Subjects page instead)</span>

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
