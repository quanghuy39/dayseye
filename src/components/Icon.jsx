// Các icon nét mảnh dạng SVG. Cách dùng: <Icon name="home" size={20} />
const PATHS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  journal: 'M5 4h14v16H5zM9 4v16M12.5 9H16M12.5 13H16',
  question: 'M4 5h16v11H11l-4 4v-4H4z',
  letter: 'M3 6h18v13H3zM3 7l9 7 9-7',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  plus: 'M12 5v14M5 12h14',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  previousYear: 'M12 5l-7 7 7 7M19 5l-7 7 7 7',
  nextYear: 'M5 5l7 7-7 7M12 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  down: 'M6 9l6 6 6-6',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l4 4',
  edit: 'M5 19l1-4L16 5l3 3L9 18zM13 20h7',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  eyeOff: 'M17.9 17.9A10 10 0 0 1 12 20c-5 0-9-4-10-8a12 12 0 0 1 4.1-5.9M9.9 4.2A9.7 9.7 0 0 1 12 4c5 0 9 4 10 8a12 12 0 0 1-2.2 3.8M14.1 14.1a3 3 0 0 1-4.2-4.2M3 3l18 18',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6v.1M4.5 12v.1M4.5 18v.1',
  history: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v4.5l3 2',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9',
  mood: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM9 10v.1M15 10v.1M8.5 14.5c1.5 2 5.5 2 7 0',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4.5 20c.8-3.8 3.8-5.5 7.5-5.5s6.7 1.7 7.5 5.5',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  shop: 'M4 9l1.5-5h13L20 9M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9M4 9a2.7 2.7 0 0 0 5.3 0a2.7 2.7 0 0 0 5.4 0a2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5',
  memory: 'M7 7h10M7 7c-2 2-3 4-3 7a6 6 0 0 0 6 6h4a6 6 0 0 0 6-6c0-3-1-5-3-7M7 7V4h10v3M9 14l3-2 3 2v3H9z',
  tree: 'M12 21v-7M9 21h6M12 3a4.5 4.5 0 0 0-3.5 7.3A4 4 0 0 0 11 17h2a4 4 0 0 0 2.5-6.7A4.5 4.5 0 0 0 12 3z',
  logout: 'M13 4H5v16h8M10 12h10M16.5 8.5L20 12l-3.5 3.5',
}

export default function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
