import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode[]> = {
  tv: [
    <rect key="a" x="4" y="5" width="16" height="11" rx="1.5" />,
    <path key="b" d="M8 20h8M12 16v4M7 8.5h.01" />,
  ],
  speaker: [<path key="a" d="M5 8v8h3l6 4V4L8 8H5z" />],
  phone: [
    <path key="a" d="M5 4h4l1.5 4-2 1.5a11 11 0 005 6l1-2 4 1.5v4c0 1-1 2-2.5 2C7.5 21 3 16.5 3 6.5 3 5 4 4 5 4z" />,
  ],
  bulb: [
    <path key="a" d="M9 4a6 6 0 013 11.3V16a1 1 0 001 1h2a1 1 0 001-1v-.7A6 6 0 119 4z" />,
    <path key="b" d="M10 19.5h4M11 21.5h2" />,
  ],
  washer: [
    <rect key="a" x="4" y="4" width="16" height="16" rx="2" />,
    <circle key="b" cx="12" cy="13" r="3.5" />,
    <path key="c" d="M8 7.5h.01M11 7.5h.01" />,
  ],
  vacuum: [
    <path key="a" d="M6 4h4l4 8v6h-3M14 12h4l2 4h-5" />,
    <circle key="b" cx="9" cy="20" r="1.5" />,
  ],
  wind: [
    <path key="a" d="M3 8h8a2.5 2.5 0 10-2.5-2.5L8.5 6" />,
    <path key="b" d="M3 12h13a2.5 2.5 0 11-2.5 2.5M3 16h6a2 2 0 11-2 2" />,
  ],
  fan: [
    <circle key="a" cx="12" cy="12" r="8" />,
    <path key="b" d="M12 8v8M8 12h8" />,
    <circle key="c" cx="12" cy="12" r="1.5" />,
  ],
  flame: [
    <path key="a" d="M12 21c3.9 0 7-3 7-7.5 0-2.8-1.5-5-3.5-7L14 6c-.5 2-2.5 3.5-5 4.5C6.5 11.8 5 14 5 16a7 7 0 007 5z" />,
  ],
  fridge: [
    <rect key="a" x="5" y="3" width="14" height="18" rx="2" />,
    <path key="b" d="M5 10h14M12 3v7M10 5.5h.01" />,
  ],
  drop: [<path key="a" d="M12 3c3 4 6 6 6 9a6 6 0 11-12 0c0-3 3-5 6-9z" />],
  kettle: [
    <path key="a" d="M5 13h13c0 4.5-3 7-6.5 7S5 17.5 5 13z" />,
    <path key="b" d="M3 13h2V8a3 3 0 013-3h2v2M18 11h3" />,
  ],
  pot: [
    <path key="a" d="M4 13h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4v-3zM2 13h20" />,
    <path key="b" d="M7 9l1 2M12 7l1 2M17 9l1 2" />,
  ],
  coffee: [
    <path key="a" d="M4 9h12v6.5A4.5 4.5 0 0111.5 20H8.5A4.5 4.5 0 014 15.5V9z" />,
    <path key="b" d="M16 10.5h1.8a2.2 2.2 0 010 4.4H16M8 5.5l.5 2M12 4.5l.5 2" />,
  ],
  toaster: [
    <rect key="a" x="5" y="7" width="14" height="10" rx="2" />,
    <path key="b" d="M8 7V5.5M12 7V5.5M16 7V5.5M8 12h.01M12 12h4" />,
  ],
  blender: [
    <path key="a" d="M9 6h6l-1.2 10H10.2L9 6zM8 16h8v2a3 3 0 01-3 3h-2a3 3 0 01-3-3v-2z" />,
    <path key="b" d="M9 8h6M10 4h4" />,
  ],
  plate: [
    <path key="a" d="M5 15a7 7 0 1014 0 7 7 0 00-14 0z" />,
    <path key="b" d="M12 6V4M9 20.5h6" />,
  ],
  iron: [
    <path key="a" d="M4 15.5h13.5L21 11h-6l-2 4.5" />,
    <path key="b" d="M12 11H7c-1.7 0-3 1-3 2.3 0 1.5 1.7 2.2 3 2.2" />,
  ],
  razor: [
    <rect key="a" x="9" y="2.5" width="6" height="5" rx="1" />,
    <path key="b" d="M9 7.5l1.5 5.5h3L15 7.5M10.5 13v7a1 1 0 001 1h1a1 1 0 001-1v-7" />,
  ],
  hair: [
    <path key="a" d="M7 6h6L18 4v8l-5-2H7a1.5 1.5 0 010-3h.5" />,
    <path key="b" d="M6 9.5C4 10 3 11.5 3 14h10M8 16.5h3" />,
  ],
  spray: [
    <path key="a" d="M11 8.5h4V19a2 2 0 01-2 2h-.5a2 2 0 01-2-2V11" />,
    <path key="b" d="M15 10l3-5M18 5l-1 4" />,
  ],
  box: [
    <path key="a" d="M12 3l8 4v10l-8 4-8-4V7l8-4z" />,
    <path key="b" d="M4 7l8 4 8-4M12 11v9" />,
  ],
};

const RULES: [RegExp, keyof typeof ICONS][] = [
  [/fryer/, "pot"],
  [/food steam/, "pot"],
  [/vacuum/, "vacuum"],
  [/washing|washer|laundry|clothes dry/, "washer"],
  [/coffee|froth|milk/, "coffee"],
  [/blender|mixer|grinder|processor|juicer|extract/, "blender"],
  [/toast|sandwich|pizza|popcorn|egg boiler/, "toaster"],
  [/cooker|microwave|oven|stove|cooktop|slow cook|fryer/, "pot"],
  [/kettle/, "kettle"],
  [/pan|casserole|saucepan|baking tray|food maker/, "plate"],
  [/refriger|fridge|freezer/, "fridge"],
  [/fan/, "fan"],
  [/air condition|air cool|air purif|exhaust|blower/, "wind"],
  [/heater|heating|heat/, "flame"],
  [/humidif|water|dispenser|purif|gravity/, "drop"],
  [/television|qled|oled|lcd|4k/, "tv"],
  [/soundbar|speaker|subwoofer|theater|theatre/, "speaker"],
  [/landline|phone/, "phone"],
  [/light|bulb/, "bulb"],
  [/hair dryer|blow/, "hair"],
  [/shaver|trimmer|groom|clipper|removal|massag|slimm/, "razor"],
  [/iron|steam|garment/, "iron"],
  [/dish|insect|rack|knife|spice|food wrap|storage|pressure washer|clean/, "spray"],
  [/pot|tea/, "plate"],
];

function iconFor(name: string): keyof typeof ICONS {
  const n = name.toLowerCase();
  for (const [re, key] of RULES) {
    if (re.test(n)) return key;
  }
  return "box";
}

export function CategoryIcon({ name, className = "" }: { name: string; className?: string }) {
  const Icon = ICONS[iconFor(name)] ?? ICONS.box;
  return (
    <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${className}`}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {Icon}
      </svg>
    </span>
  );
}