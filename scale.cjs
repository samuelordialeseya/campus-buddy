const fs = require('fs');

let css = fs.readFileSync('src/index.css', 'utf-8');

const changes = [
  ['.cb-card {\\n  background: var(--cb-glass);\\n  backdrop-filter: blur(18px);\\n  -webkit-backdrop-filter: blur(18px);\\n  border: 1px solid var(--cb-glass-border);\\n  border-radius: var(--cb-radius);\\n  padding: 12px;', '.cb-card {\\n  background: var(--cb-glass);\\n  backdrop-filter: blur(18px);\\n  -webkit-backdrop-filter: blur(18px);\\n  border: 1px solid var(--cb-glass-border);\\n  border-radius: var(--cb-radius);\\n  padding: 20px;'],
  ['.cb-dashboard {\\n  display: flex;\\n  flex-direction: column;\\n  gap: 12px;', '.cb-dashboard {\\n  display: flex;\\n  flex-direction: column;\\n  gap: 20px;'],
  ['.cb-grid-dashboard {\\n  display: grid;\\n  grid-template-columns: 1fr;\\n  gap: 9px;', '.cb-grid-dashboard {\\n  display: grid;\\n  grid-template-columns: 1fr;\\n  gap: 16px;'],
  ['.cb-mini-bars {\\n  display: grid;\\n  gap: 8px;\\n  max-width: 520px;\\n  margin-top: 10px;', '.cb-mini-bars {\\n  display: grid;\\n  gap: 12px;\\n  max-width: 520px;\\n  margin-top: 16px;'],
  ['.cb-mini-bar__top {\\n  display: flex;\\n  justify-content: space-between;\\n  font-size: 10px;', '.cb-mini-bar__top {\\n  display: flex;\\n  justify-content: space-between;\\n  font-size: 13px;'],
  ['.cb-mini-bar__track {\\n  height: 4px;', '.cb-mini-bar__track {\\n  height: 8px;'],
  ['.cb-hero__sub {\\n  margin: 0;\\n  font-size: 11px;', '.cb-hero__sub {\\n  margin: 0;\\n  font-size: 13px;'],
  ['.dash-top {\\n  display: grid;\\n  grid-template-columns: 1fr 1fr 1fr;\\n  gap: 9px;\\n  margin-bottom: 9px;', '.dash-top {\\n  display: grid;\\n  grid-template-columns: 1fr 1fr 1fr;\\n  gap: 16px;\\n  margin-bottom: 16px;'],
  ['.cb-profile-card {\\n  display: flex;\\n  flex-direction: column;\\n  align-items: center;\\n  justify-content: center;\\n  padding: 14px 10px;', '.cb-profile-card {\\n  display: flex;\\n  flex-direction: column;\\n  align-items: center;\\n  justify-content: center;\\n  padding: 24px 16px;'],
  ['.cb-profile-card__photo {\\n  width: 44px;\\n  height: 44px;\\n  margin: 0 auto 7px;\\n  border-radius: 50%;\\n  background: linear-gradient(135deg, rgba(168, 85, 247, 0.35), rgba(59, 130, 246, 0.35));\\n  border: 1px solid var(--cb-glass-border);\\n  display: flex;\\n  align-items: center;\\n  justify-content: center;\\n  font-size: 14px;', '.cb-profile-card__photo {\\n  width: 64px;\\n  height: 64px;\\n  margin: 0 auto 10px;\\n  border-radius: 50%;\\n  background: linear-gradient(135deg, rgba(168, 85, 247, 0.35), rgba(59, 130, 246, 0.35));\\n  border: 1px solid var(--cb-glass-border);\\n  display: flex;\\n  align-items: center;\\n  justify-content: center;\\n  font-size: 20px;'],
  ['.cb-profile-card__name {\\n  margin: 0;\\n  font-size: 13px;', '.cb-profile-card__name {\\n  margin: 0;\\n  font-size: 18px;'],
  ['.cb-profile-card__role {\\n  margin: 0;\\n  font-size: 10px;', '.cb-profile-card__role {\\n  margin: 0;\\n  font-size: 13px;'],
  ['.cb-profile-card__badge {\\n  position: absolute;\\n  top: 10px;\\n  right: 10px;\\n  font-size: 9px;', '.cb-profile-card__badge {\\n  position: absolute;\\n  top: 12px;\\n  right: 12px;\\n  font-size: 11px;'],
  ['.cb-timer-card {\\n  display: flex;\\n  flex-direction: column;\\n  align-items: center;\\n  justify-content: center;\\n  padding: 12px 8px;\\n  gap: 8px;', '.cb-timer-card {\\n  display: flex;\\n  flex-direction: column;\\n  align-items: center;\\n  justify-content: center;\\n  padding: 24px 16px;\\n  gap: 14px;'],
  ['.cb-timer-ring-wrap {\\n  position: relative;\\n  width: 58px;\\n  height: 58px;', '.cb-timer-ring-wrap {\\n  position: relative;\\n  width: 80px;\\n  height: 80px;'],
  ['.cb-timer-digits {\\n  font-size: 11px;', '.cb-timer-digits {\\n  font-size: 16px;'],
  ['.cb-round-btn {\\n  width: 26px;\\n  height: 26px;', '.cb-round-btn {\\n  width: 32px;\\n  height: 32px;'],
  ['.cb-round-btn svg {\\n  width: 12px;\\n  height: 12px;', '.cb-round-btn svg {\\n  width: 16px;\\n  height: 16px;'],
  ['.cb-acc-item {\\n  width: 100%;\\n  display: flex;\\n  justify-content: space-between;\\n  align-items: center;\\n  padding: 10px 14px;\\n  border: none;\\n  background: transparent;\\n  font: inherit;\\n  text-align: left;\\n  cursor: pointer;\\n  border-bottom: 1px solid rgba(0, 0, 0, 0.06);\\n  color: var(--cb-heading);\\n  font-size: 12px;', '.cb-acc-item {\\n  width: 100%;\\n  display: flex;\\n  justify-content: space-between;\\n  align-items: center;\\n  padding: 14px 16px;\\n  border: none;\\n  background: transparent;\\n  font: inherit;\\n  text-align: left;\\n  cursor: pointer;\\n  border-bottom: 1px solid rgba(0, 0, 0, 0.06);\\n  color: var(--cb-heading);\\n  font-size: 14px;'],
  ['.cb-subject-list {\\n  margin: 0;\\n  padding: 4px 14px 10px 28px;\\n  list-style: disc;\\n  color: var(--cb-text-soft);\\n  font-size: 11px;', '.cb-subject-list {\\n  margin: 0;\\n  padding: 8px 16px 14px 32px;\\n  list-style: disc;\\n  color: var(--cb-text-soft);\\n  font-size: 13px;'],
  ['.cb-kicker {\\n  font-size: 9px;', '.cb-kicker {\\n  font-size: 11px;'],
  ['.cb-study-week__head strong {\\n  font-size: 18px;', '.cb-study-week__head strong {\\n  font-size: 24px;'],
  ['.cb-ai-quick__title {\\n  display: flex;\\n  align-items: center;\\n  gap: 6px;\\n  font-weight: 500;\\n  font-size: 11px;', '.cb-ai-quick__title {\\n  display: flex;\\n  align-items: center;\\n  gap: 8px;\\n  font-weight: 500;\\n  font-size: 14px;'],
  ['.cb-week-cal__head strong {\\n  font-size: 13px;', '.cb-week-cal__head strong {\\n  font-size: 16px;'],
  ['.cb-cal-day {\\n  background: rgba(255, 255, 255, 0.05);\\n  border-radius: var(--cb-radius-sm);\\n  padding: 8px;\\n  min-height: 70px;', '.cb-cal-day {\\n  background: rgba(255, 255, 255, 0.05);\\n  border-radius: var(--cb-radius-sm);\\n  padding: 10px;\\n  min-height: 85px;'],
  ['.cb-cal-day__lbl {\\n  font-size: 9px;', '.cb-cal-day__lbl {\\n  font-size: 12px;'],
  ['.cb-cal-pill {\\n  font-size: 8px;\\n  padding: 3px 5px;\\n  border-radius: 5px;\\n  margin-bottom: 3px;', '.cb-cal-pill {\\n  font-size: 11px;\\n  padding: 4px 6px;\\n  border-radius: 6px;\\n  margin-bottom: 4px;'],
  ['.cb-tracker-mini__row strong {\\n  font-size: 20px;', '.cb-tracker-mini__row strong {\\n  font-size: 26px;'],
  ['.cb-assignments-dark__head h3 {\\n  margin: 0;\\n  font-size: 11px;', '.cb-assignments-dark__head h3 {\\n  margin: 0;\\n  font-size: 14px;'],
  ['.cb-badge {\\n  background: rgba(255, 255, 255, 0.14);\\n  padding: 1px 6px;\\n  border-radius: 9px;\\n  font-size: 10px;', '.cb-badge {\\n  background: rgba(255, 255, 255, 0.14);\\n  padding: 2px 8px;\\n  border-radius: 12px;\\n  font-size: 12px;'],
  ['.cb-task-line__text {\\n  font-size: 11px;', '.cb-task-line__text {\\n  font-size: 13px;'],
  ['.cb-task-line__time {\\n  font-size: 9px;', '.cb-task-line__time {\\n  font-size: 11px;'],
  ['.cb-timeline__title {\\n  margin: 0 0 2px;\\n  font-weight: 500;\\n  font-size: 11px;', '.cb-timeline__title {\\n  margin: 0 0 4px;\\n  font-weight: 500;\\n  font-size: 14px;'],
  ['.cb-muted {\\n  color: var(--cb-text-soft);\\n  font-size: 10px;', '.cb-muted {\\n  color: var(--cb-text-soft);\\n  font-size: 12px;'],
  ['.cb-stat-inline strong {\\n  font-size: 14px;', '.cb-stat-inline strong {\\n  font-size: 16px;'],
  ['.cb-avatar {\\n  width: 28px;\\n  height: 28px;\\n  border-radius: 50%;\\n  background: linear-gradient(135deg, #a855f7, #3b82f6);\\n  display: flex;\\n  align-items: center;\\n  justify-content: center;\\n  font-size: 10px;', '.cb-avatar {\\n  width: 34px;\\n  height: 34px;\\n  border-radius: 50%;\\n  background: linear-gradient(135deg, #a855f7, #3b82f6);\\n  display: flex;\\n  align-items: center;\\n  justify-content: center;\\n  font-size: 12px;']
];

for (const [target, repl] of changes) {
  css = css.replace(target, repl);
}

fs.writeFileSync('src/index.css', css);
console.log('Scale updated successfully.');
