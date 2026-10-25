/* Slix icons — inline Lucide-style SVGs (24×24, stroke = currentColor).
   NEVER use emoji as UI icons. Add icons by exporting a new Lucide wrapper.  */

import type { SVGProps } from "react";

function I({ d, ...props }: Omit<SVGProps<SVGSVGElement>, "d"> & { d: string | string[] }) {
  const segs = Array.isArray(d) ? d : [d];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {segs.map((seg, i) => (
        <path key={i} d={seg} />
      ))}
    </svg>
  );
}

export const Sun = (p: SVGProps<SVGSVGElement>) => (
  <I
    d="M12 3v1m0 16v1m9-9h1M3 12h1m15.36 6.36-.7-.7M6.34 6.34l-.7-.7m12.02 0-.7.7M6.34 17.66l-.7.7M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
    {...p}
  />
);
export const Moon = (p: SVGProps<SVGSVGElement>) => (
  <I d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" {...p} />
);
export const Search = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z", "M21 21l-4.35-4.35"]} {...p} />
);
export const Cart = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M6 6h15l-1.5 9h-12L6 6Z",
      "M6 6 5 3H2",
      "M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm10 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    ]}
    {...p}
  />
);
export const User = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"]} {...p} />
);
export const Users = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
      "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
      "M22 21v-2a4 4 0 0 0-3-3.87",
      "M16 3.13a4 4 0 0 1 0 7.75",
    ]}
    {...p}
  />
);
export const Heart = (p: SVGProps<SVGSVGElement>) => (
  <I
    d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    {...p}
  />
);
export const Zap = (p: SVGProps<SVGSVGElement>) => <I d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" {...p} />;
export const Shield = (p: SVGProps<SVGSVGElement>) => (
  <I
    d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z m-8-2 2 3.5 2.5 1-2.5 1L12 18l-1-3.5-2.5-1 2.5-1L12 11Z"
    {...p}
  />
);
export const Gamepad = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M6 11h4M8 9v4M15 12h.01M18 10h.01",
      "M17.32 5H6.68A4 4 0 0 0 3 7.68v8.64a3.2 3.2 0 0 0 5.58 2.12L10 17h4l1.42 1.44A3.2 3.2 0 0 0 21 16.32V7.68A4 4 0 0 0 17.32 5Z",
    ]}
    {...p}
  />
);
export const Gift = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M20 12v10H4V12M2 7h20v5H2zM12 22V7", "M12 7v-1a3 3 0 0 0-3-3c-1.66 0-3 1-3 3", "M12 7V6a3 3 0 0 1 3-3c1.66 0 3 1 3 3"]}
    {...p}
  />
);
export const Clock = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "M12 7v5l3 3"]} {...p} />
);
export const Flame = (p: SVGProps<SVGSVGElement>) => (
  <I
    d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.57-3.99 1-6-2.56 0-5.5 4-5.5 8a4.5 4.5 0 1 0 9 0M16 17a2 2 0 0 1-2-1.5c-.5-1.5.5-3.5 3-5.5 1.5 3 2 4.5 2 6a3 3 0 0 1-3 3.5"
    {...p}
  />
);
export const Ticket = (p: SVGProps<SVGSVGElement>) => (
  <I d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a1 1 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a1 1 0 0 0 0-4Z m7-2v12" {...p} />
);
export const Coins = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M13 16a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M9.95 2.44C7.02 4.06 5 7.28 5 11c0 3.72 2.02 6.94 4.95 8.56"]} {...p} />
);
export const GiftCard = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M4 6h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z", "M22 10H2m5 0v6"]} {...p} />
);
export const Film = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M3 3h18v18H3z", "M7 3v18M17 3v18M3 12h18M3 7h4m10 0h4M3 17h4m10 0h4"]} {...p} />
);
export const Wallet = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5", "M18 12a2 2 0 0 0 0 4h4v-4Z"]}
    {...p}
  />
);
export const Star = (p: SVGProps<SVGSVGElement>) => (
  <I d="M12 2l2.9 6.26 6.85.74-5.08 4.62 1.4 6.72L12 17l-6.07 3.34 1.4-6.72L2.25 9l6.85-.74L12 2Z" {...p} />
);
export const Chat = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M7.9 20A9 9 0 1 0 4 16.1L2 22Z", "M8 12h.01M12 12h.01M16 12h.01"]} {...p} />
);
export const Book = (p: SVGProps<SVGSVGElement>) => (
  <I d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Zm0 0A2.5 2.5 0 0 1 6.5 17H20" {...p} />
);
export const Layout = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M3 3h18v18H3z", "M3 9h18M3 15h18M9 3v18M15 3v18"]} {...p} />
);
export const Settings = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
      "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z",
    ]}
    {...p}
  />
);
export const ArrowRight = (p: SVGProps<SVGSVGElement>) => <I d="M5 12h14m-6-6 6 6-6 6" {...p} />;
export const ArrowDown = (p: SVGProps<SVGSVGElement>) => <I d="M12 5v14m-6-6 6 6 6-6" {...p} />;
export const Check = (p: SVGProps<SVGSVGElement>) => <I d="M20 6 9 17l-5-5" {...p} />;
export const X = (p: SVGProps<SVGSVGElement>) => <I d="M18 6 6 18M6 6l12 12" {...p} />;
export const Close = X;
export const Quote = (p: SVGProps<SVGSVGElement>) => (
  <I
    d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v7Zm12 0c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3Z"
    {...p}
  />
);
export const Bell = (p: SVGProps<SVGSVGElement>) => (
  <I d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" {...p} />
);
export const Globe = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "M2 12h20", "M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"]}
    {...p}
  />
);
export const Refresh = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M21 2v6h-6", "M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"]} {...p} />
);
export const ShieldCheck = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z", "m9 12 2 2 4-4"]} {...p} />
);
export const Truck = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M14 8h4l4 4v6h-2m-6-10v10H5m9-10V6H2v12h3", "M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"]}
    {...p}
  />
);
export const Copy = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M8 8h12v12H8z", "M6 4h10a2 2 0 0 1 2 2M4 6h10a2 2 0 0 1 2 2v10"]} {...p} />
);

/* ── Admin finance & risk addendum (Lucide paths, currentColor) ── */

export const TrendingUp = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M22 7 13.5 15.5l-5-5L2 17", "M16 7h6v6"]} {...p} />
);
export const TrendingDown = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M22 17 13.5 8.5l-5 5L2 7", "M16 17h6v-6"]} {...p} />
);
export const BarChart = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M3 21h18", "M8 21v-9", "M13 21V8", "M18 21V4"]} {...p} />
);
export const PieChart = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M21.21 15.89A10 10 0 1 1 8 2.83", "M22 12A10 10 0 0 0 12 2v10Z"]} {...p} />
);
export const Percent = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M19 5 5 19",
      "M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm11 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    ]}
    {...p}
  />
);
export const Plus = (p: SVGProps<SVGSVGElement>) => <I d="M5 12h14M12 5v14" {...p} />;
export const Minus = (p: SVGProps<SVGSVGElement>) => <I d="M5 12h14" {...p} />;
export const Download = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"]} {...p} />
);
export const Upload = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"]} {...p} />
);
export const FileText = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M9 13h6", "M9 17h6"]} {...p} />
);
export const AlertTriangle = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z", "M12 9v4m0 4h.01"]}
    {...p}
  />
);
export const Ban = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "m4.9 4.9 14.2 14.2"]} {...p} />
);
export const Filter = (p: SVGProps<SVGSVGElement>) => (
  <I d="M22 3H2l8 9.46V19l4 2v-8.54L22 3Z" {...p} />
);
export const Landmark = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M3 22h18", "M6 18v-7", "M10 18v-7", "M14 18v-7", "M18 18v-7", "M12 2 3 7h18L12 2Z"]}
    {...p}
  />
);
export const Scale = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
      "m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
      "M7 21h10",
      "M12 3v18",
      "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2",
    ]}
    {...p}
  />
);
export const Lock = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M3 11h18a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z", "M7 11V7a5 5 0 0 1 10 0v4"]}
    {...p}
  />
);
export const KeyRound = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M2 18v3h3l9.5-9.5", "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"]} {...p} />
);
export const Eye = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"]}
    {...p}
  />
);
export const EyeOff = (p: SVGProps<SVGSVGElement>) => (
  <I d={["m3 3 18 18", "m17 7 4 4", "m21 7-4 4", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"]} {...p} />
);
export const Fingerprint = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M12 3a9 9 0 0 0-9 9c0 2 .5 4 1.5 6",
      "M12 3a9 9 0 0 1 9 9c0 3-1 6-2.5 8.5",
      "M12 7a5 5 0 0 0-5 5 15 15 0 0 0 1 5.5",
      "M12 7a5 5 0 0 1 5 5c0 3.5-.8 6.6-2 9",
      "M12 11v.01",
    ]}
    {...p}
  />
);
export const Banknote = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M2 6h20v12H2z", "M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-6 2h.01M18 10h.01"]}
    {...p}
  />
);
export const Send = (p: SVGProps<SVGSVGElement>) => <I d={["m22 2-7 20-4-9-9-4Z", "M22 2 11 13"]} {...p} />;
export const Bot = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M12 2v3",
      "M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
      "M9 11h.01M15 11h.01",
      "M9 16h6",
    ]}
    {...p}
  />
);
export const Activity = (p: SVGProps<SVGSVGElement>) => <I d="M22 12h-4l-3 9L9 3l-3 9H2" {...p} />;
export const History = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M3 3v5h5", "M3.05 13A9 9 0 1 0 6 5.3L3 8", "M12 7v5l4 2"]} {...p} />
);
export const Database = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={[
      "M3 5c0-1.66 4-3 9-3s9 1.34 9 3-4 3-9 3-9-1.34-9-3Z",
      "M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5",
      "M3 12c0 1.66 4 3 9 3s9-1.34 9-3",
    ]}
    {...p}
  />
);
export const Cloud = (p: SVGProps<SVGSVGElement>) => (
  <I d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" {...p} />
);
export const Power = (p: SVGProps<SVGSVGElement>) => (
  <I d={["M18.36 6.64a9 9 0 1 1-12.73 0", "M12 2v10"]} {...p} />
);
export const ListChecks = (p: SVGProps<SVGSVGElement>) => (
  <I d={["m3 7 2 2 4-4", "m3 17 2 2 4-4", "M13 7h8M13 17h8"]} {...p} />
);
export const GitMerge = (p: SVGProps<SVGSVGElement>) => (
  <I
    d={["M8 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M5 3v12", "M17 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z", "M17 9v3a6 6 0 0 1-6 6"]}
    {...p}
  />
);
