const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};
const make = (children) => (props) => (
  <svg {...base} {...props}>
    {children}
  </svg>
);

export const ArrowLeft = make(<><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></>);
export const ChevronLeft = make(<path d="m15 6-6 6 6 6" />);
export const ChevronRight = make(<path d="m9 6 6 6-6 6" />);
export const Search = make(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></>);
export const Close = make(<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>);
export const Check = make(<path d="m5 12.5 4.5 4.5L19 7.500" />);
export const Alert = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7.500v5" /><path d="M12 16.200v.1" /></>);
export const Sun = make(<><circle cx="12" cy="12" r="3.800" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400" /></>);
export const Leaf = make(<><path d="M12 4C7.500 6.200 5.500 9.500 5.500 13.200c0 3.600 2.700 6.400 6.500 7.800 3.800-1.400 6.500-4.200 6.500-7.800C18.500 9.500 16.500 6.200 12 4Z" /><path d="M12 9.500V21" /></>);
export const Book = make(<><path d="M5 4.500h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.500Z" /><path d="M5 17a3 3 0 0 1 3-3h10" /></>);
export const Plus = make(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
export const Pencil = make(<><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.500 6.500 4 4" /></>);

// brand-style social marks, drawn to match the reference
export const XMark = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M17.8 3h3.100l-6.800 7.700L22 21h-6.200l-4.900-6.400L5.300 21H2.200l7.300-8.300L1.900 3h6.400l4.400 5.800L17.800 3Zm-1.100 16.200h1.700L7.300 4.700H5.500l11.200 14.500Z" />
  </svg>
);
export const AppleMark = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M16.400 12.600c0-2.400 2-3.500 2.100-3.600-1.100-1.700-2.900-1.900-3.500-1.900-1.500-.2-2.900.9-3.700.9-.8 0-1.900-.9-3.200-.8-1.600 0-3.100 1-4 2.400-1.700 3-.4 7.400 1.200 9.800.8 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8 1.500 0 1.900.8 3.200.8 1.300 0 2.100-1.200 2.900-2.400.9-1.400 1.300-2.700 1.300-2.800 0 0-2.400-1-2.400-4Zm-2.400-7c.7-.8 1.100-1.900 1-3-1 0-2.100.7-2.800 1.500-.6.700-1.100 1.800-1 2.900 1.100.1 2.100-.6 2.800-1.400Z" />
  </svg>
);
export const GoogleMark = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path fill="#4285F4" d="M22.500 12.200c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.600c2.100-1.900 3.200-4.800 3.200-8Z" />
    <path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.700c-1 .7-2.300 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.100v2.800A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.200V7.200H2.100a11 11 0 0 0 0 9.800l3.700-2.800Z" />
    <path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.700l3.200-3.200A11 11 0 0 0 2.100 7.200L5.800 10c.9-2.700 3.300-4.600 6.200-4.600Z" />
  </svg>
);
