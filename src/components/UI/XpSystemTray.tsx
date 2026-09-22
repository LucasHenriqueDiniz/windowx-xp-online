"use client";

import "./XpPrimitives.css";

interface XpSystemTrayProps {
  icons: string[];
  time: string;
}

export default function XpSystemTray({ icons, time }: XpSystemTrayProps) {
  return (
    <div className="xp-ui-system-tray">
      <div className="xp-ui-system-tray__icons">
        {icons.map((icon, index) => (
          <img key={`${icon}-${index}`} src={icon} alt="" width={16} height={16} />
        ))}
      </div>
      <div className="xp-ui-system-tray__time">{time}</div>
    </div>
  );
}
