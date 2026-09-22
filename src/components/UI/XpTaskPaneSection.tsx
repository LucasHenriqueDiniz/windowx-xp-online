"use client";

import { useState } from "react";
import Image from "next/image";
import { Pullup } from "../../../public/assets/icons";
import "./XpPrimitives.css";

interface XpTaskPaneSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function XpTaskPaneSection({
  title,
  children,
  defaultOpen = true,
}: XpTaskPaneSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="xp-ui-taskpane__section">
      <button
        type="button"
        className="xp-ui-taskpane__header xp-ui-taskpane__toggle"
        onClick={() => setIsOpen((value) => !value)}
      >
        <span>{title}</span>
        <Image
          className={`xp-ui-taskpane__chevron${isOpen ? "" : " is-collapsed"}`}
          src={Pullup.src}
          alt=""
          width={18}
          height={18}
        />
      </button>
      {isOpen ? <div className="xp-ui-taskpane__body">{children}</div> : null}
    </section>
  );
}
