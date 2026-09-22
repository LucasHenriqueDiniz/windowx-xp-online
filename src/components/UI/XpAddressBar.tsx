"use client";

import Image from "next/image";
import { ForwardRounded, InternetExplorer, Links } from "../../../public/assets/icons";
import XpDropButton from "./XpDropButton";
import "./XpPrimitives.css";

interface XpAddressBarProps {
  label?: string;
  value: string;
  leadingIcon?: string;
  showLinks?: boolean;
}

export default function XpAddressBar({
  label = "Address",
  value,
  leadingIcon = InternetExplorer.src,
  showLinks = true,
}: XpAddressBarProps) {
  return (
    <section className="xp-ui-addressbar">
      <div className="xp-ui-addressbar__title">{label}</div>

      <div className="xp-ui-addressbar__content">
        <Image
          src={leadingIcon}
          alt=""
          width={14}
          height={14}
          className="xp-ui-addressbar__content-img"
        />
        <div className="xp-ui-addressbar__content-text">{value}</div>
        <XpDropButton className="xp-ui-addressbar__content-dropdown" />
      </div>

      <button type="button" className="xp-ui-addressbar__go">
        <Image src={ForwardRounded.src} alt="" width={20} height={20} className="xp-ui-addressbar__go-img" />
        <span className="xp-ui-addressbar__go-text">Go</span>
      </button>

      {showLinks ? (
        <>
          <div className="xp-ui-addressbar__separator" />
          <button type="button" className="xp-ui-addressbar__links" disabled>
            <span className="xp-ui-addressbar__links-text">Links</span>
            <Image src={Links.src} alt="" width={8} height={5} className="xp-ui-addressbar__links-img" />
          </button>
        </>
      ) : null}
    </section>
  );
}
