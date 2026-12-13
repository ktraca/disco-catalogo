const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
export const IconGrid = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...s}><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>
);
export const IconCards = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...s}><rect x="7" y="4" width="10" height="16" rx="2"/><path d="M4 7v10M20 7v10"/></svg>
);
export const IconSort = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...s}><path d="M8 19V5M4.5 8.5 8 5l3.5 3.5M16 5v14M12.5 15.5 16 19l3.5-3.5"/></svg>
);
export const IconSearch = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...s} strokeWidth="2"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>
);
export const IconClose = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...s} strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg>
);
export const IconBack = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...s} strokeWidth="2"><path d="M15 5l-7 7 7 7"/></svg>
);
export const IconDisc = ({ size = 40 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...s} strokeWidth="1.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/></svg>
);
export const IconCheck = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...s} strokeWidth="2.2"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
);
export const IconStar = ({ filled = false, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
  </svg>
);
export const IconEdit = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" />
  </svg>
);
export const IconPlus = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
);
export const IconPlay = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
);
export const IconPause = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></svg>
);
export const IconPin = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...s} strokeWidth="2"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/></svg>
);
export const IconPeople = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...s} strokeWidth="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.4 3.4 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/></svg>
);
