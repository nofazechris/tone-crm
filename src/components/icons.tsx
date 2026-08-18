import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps) {
  return {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...props,
  };
}

export const IconDashboard = (p: IconProps) => (<svg {...base(p)}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>);
export const IconPipeline = (p: IconProps) => (<svg {...base(p)}><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="11" rx="1.5" /><rect x="17" y="4" width="4" height="7" rx="1.5" /></svg>);
export const IconContacts = (p: IconProps) => (<svg {...base(p)}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" /><path d="M16 5.5a3 3 0 0 1 0 5.8" /><path d="M17 20a5 5 0 0 0-2.5-4.3" /></svg>);
export const IconCompanies = (p: IconProps) => (<svg {...base(p)}><path d="M4 21V6a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15" /><path d="M14 10h5a1 1 0 0 1 1 1v10" /><path d="M4 21h16" /><path d="M7 9h3M7 12h3M7 15h3" /></svg>);
export const IconProjects = (p: IconProps) => (<svg {...base(p)}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>);
export const IconTasks = (p: IconProps) => (<svg {...base(p)}><path d="M9 6h11M9 12h11M9 18h11" /><path d="m3.5 6 1 1 1.5-2" /><path d="m3.5 12 1 1 1.5-2" /><path d="m3.5 18 1 1 1.5-2" /></svg>);
export const IconCalendar = (p: IconProps) => (<svg {...base(p)}><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9h18M8 2.5v4M16 2.5v4" /></svg>);
export const IconReports = (p: IconProps) => (<svg {...base(p)}><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></svg>);
export const IconInbox = (p: IconProps) => (<svg {...base(p)}><path d="M3 13l2.5-8a1 1 0 0 1 1-.7h11a1 1 0 0 1 1 .7L21 13v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></svg>);
export const IconBell = (p: IconProps) => (<svg {...base(p)}><path d="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" /><path d="M10.5 20a1.8 1.8 0 0 0 3 0" /></svg>);
export const IconSettings = (p: IconProps) => (<svg {...base(p)}><circle cx="12" cy="12" r="3" /><path d="M19.4 13.5a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 0 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9 2 2 0 0 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 6.9 2.6l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5 2 2 0 0 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1 2 2 0 0 1 0 4 1.7 1.7 0 0 0-1.5 1z" /></svg>);
export const IconSearch = (p: IconProps) => (<svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>);
export const IconPlus = (p: IconProps) => (<svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>);
export const IconChevronDown = (p: IconProps) => (<svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>);
export const IconChevronLeft = (p: IconProps) => (<svg {...base(p)}><path d="m15 6-6 6 6 6" /></svg>);
export const IconX = (p: IconProps) => (<svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconMenu = (p: IconProps) => (<svg {...base(p)}><path d="M4 6h16M4 12h16M4 18h16" /></svg>);
export const IconCheck = (p: IconProps) => (<svg {...base(p)}><path d="m5 12 5 5L20 6" /></svg>);
export const IconLogout = (p: IconProps) => (<svg {...base(p)}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>);
export const IconTrophy = (p: IconProps) => (<svg {...base(p)}><path d="M8 4h8v4a4 4 0 0 1-8 0z" /><path d="M8 5H5a2 2 0 0 0 2 4M16 5h3a2 2 0 0 1-2 4" /><path d="M12 12v4M9 20h6M10 16h4l.5 4h-5z" /></svg>);
export const IconTrend = (p: IconProps) => (<svg {...base(p)}><path d="m3 16 5-5 4 4 8-8" /><path d="M15 7h5v5" /></svg>);
export const IconMoney = (p: IconProps) => (<svg {...base(p)}><circle cx="12" cy="12" r="8" /><path d="M12 7v10M9.5 9.5a2 2 0 0 1 2-1.5h1a1.8 1.8 0 0 1 0 3.5h-1a1.8 1.8 0 0 0 0 3.5h1a2 2 0 0 0 2-1.5" /></svg>);
export const IconUsers = IconContacts;
