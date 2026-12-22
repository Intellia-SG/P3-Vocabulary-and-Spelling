export function Icon({ name, size = 20, className = '' }) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.1,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'home':
      return <svg {...p}><path d="M3 10.5L12 3l9 7.5" /><path d="M5 10v10h14V10" /><path d="M9.5 20v-6h5v6" /></svg>;
    case 'map':
      return <svg {...p}><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14" /><path d="M15 6v14" /></svg>;
    case 'book':
      return <svg {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5V21" /></svg>;
    case 'compass':
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></svg>;
    case 'check':
      return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
    case 'chart':
      return <svg {...p}><path d="M4 20h16" /><path d="M7 16v-5" /><path d="M12 16V7" /><path d="M17 16v-8" /></svg>;
    case 'badge':
      return <svg {...p}><circle cx="12" cy="9" r="6" /><path d="M9 14.5L7 22l5-2.5L17 22l-2-7.5" /></svg>;
    case 'back':
      return <svg {...p}><path d="M15 18l-6-6 6-6" /></svg>;
    case 'next':
      return <svg {...p}><path d="M9 18l6-6-6-6" /></svg>;
    case 'hint':
      return <svg {...p}><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /></svg>;
    case 'retry':
      return <svg {...p}><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7" /><path d="M4 4v4.7h4.7" /></svg>;
    case 'sound-on':
      return <svg {...p}><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>;
    case 'sound-off':
      return <svg {...p}><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M16 9l5 6" /><path d="M21 9l-5 6" /></svg>;
    case 'stop':
      return <svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" /></svg>;
    case 'user':
      return <svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>;
    case 'scale':
      return <svg {...p}><path d="M12 3v18" /><path d="M4 7h16" /><path d="M6 7l-3 7h6l-3-7z" /><path d="M18 7l-3 7h6l-3-7z" /></svg>;
    case 'clock':
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case 'dial':
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 12l4-4" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>;
    case 'spark':
      return <svg {...p}><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" /></svg>;
    case 'pin':
      return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case 'link':
      return <svg {...p}><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5" /></svg>;
    case 'print':
      return <svg {...p}><path d="M7 8V3h10v5" /><path d="M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><rect x="7" y="14" width="10" height="7" rx="1" /></svg>;
    case 'bolt':
      return <svg {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></svg>;
    case 'tag':
      return <svg {...p}><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" /><circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" /></svg>;
    default:
      return null;
  }
}
