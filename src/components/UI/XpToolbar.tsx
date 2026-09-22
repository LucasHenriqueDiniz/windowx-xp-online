"use client";

import { useState } from "react";
import {
  BackRounded,
  FavoriteAction,
  ForwardRounded,
  HistoryAction,
  HomeAction,
  MailAction,
  MsnAction,
  PrinterAction,
  RefreshAction,
  Search,
  StickersAction,
  StopLoading,
} from "../../../public/assets/icons";
import XpContextMenu, { type XpContextMenuItem } from "./XpContextMenu";
import XpIconButton from "./XpIconButton";
import "./XpPrimitives.css";

export interface XpToolbarItem {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  options?: XpContextMenuItem[];
  onClick?: () => void;
  showLabel?: boolean;
  showDropdown?: boolean;
}

interface XpToolbarProps {
  blocks: XpToolbarItem[][];
}

export const explorerToolbarBlocks: XpToolbarItem[][] = [
  [
    {
      id: "back",
      label: "Back",
      icon: BackRounded.src,
      showLabel: true,
      showDropdown: true,
      options: [
        { id: "back-last", label: "Last Page" },
        { id: "back-home", label: "Back to Home" },
      ],
    },
    {
      id: "forward",
      label: "Next",
      icon: ForwardRounded.src,
      showDropdown: true,
      options: [
        { id: "forward-last", label: "Forward to Last Page" },
        { id: "forward-favorite", label: "Forward to Favorite" },
      ],
    },
    { id: "stop", label: "Stop", icon: StopLoading.src },
    { id: "refresh", label: "Refresh", icon: RefreshAction.src },
    { id: "home", label: "Home", icon: HomeAction.src },
  ],
  [
    { id: "search", label: "Search", icon: Search.src, showLabel: true },
    { id: "favorites", label: "Favorites", icon: FavoriteAction.src, showLabel: true },
    { id: "history", label: "History", icon: HistoryAction.src },
  ],
  [
    { id: "printer", label: "Printer", icon: PrinterAction.src },
    { id: "stickers", label: "Stickers", icon: StickersAction.src },
    { id: "msn", label: "MSN", icon: MsnAction.src },
    {
      id: "email",
      label: "E-mail",
      icon: MailAction.src,
      showDropdown: true,
      options: [
        { id: "mail-read", label: "Read Mail" },
        { id: "mail-new", label: "New Message..." },
        { id: "mail-send-link", label: "Send a Link..." },
      ],
    },
  ],
];

export const myComputerToolbarBlocks: XpToolbarItem[][] = [
  [
    {
      id: "back",
      label: "Back",
      icon: BackRounded.src,
      showLabel: true,
      showDropdown: true,
      disabled: true,
      options: [
        { id: "back-last", label: "Last Location" },
        { id: "back-root", label: "Back to My Computer" },
      ],
    },
    {
      id: "forward",
      label: "Forward",
      icon: ForwardRounded.src,
      showDropdown: true,
      disabled: true,
      options: [
        { id: "forward-last", label: "Forward to Last Location" },
        { id: "forward-next", label: "Forward to Next Location" },
      ],
    },
    { id: "up", label: "Up", icon: HomeAction.src },
  ],
  [
    { id: "search", label: "Search", icon: Search.src, showLabel: true },
    { id: "folders", label: "Folders", icon: FavoriteAction.src, showLabel: true },
  ],
  [
    {
      id: "views",
      label: "Views",
      icon: StickersAction.src,
      showDropdown: true,
      options: [
        { id: "views-icons", label: "Icons" },
        { id: "views-list", label: "List" },
        { id: "views-details", label: "Details" },
      ],
    },
  ],
];

export default function XpToolbar({ blocks }: XpToolbarProps) {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <div className="xp-ui-toolbar">
      {blocks.map((block, blockIndex) => (
        <div key={`block-${blockIndex}`} className="xp-ui-toolbar__block">
          {block.map((item) => (
            <div
              key={item.id}
              className="xp-ui-toolbar__group"
              onMouseLeave={() => setOpenItem((current) => (current === item.id ? null : current))}
            >
              <XpIconButton
                icon={item.icon}
                label={item.showLabel ? item.label : ""}
                disabled={item.disabled}
                showDropdown={item.showDropdown}
                onClick={() => {
                  if (item.options?.length) {
                    setOpenItem((current) => (current === item.id ? null : item.id));
                  } else {
                    item.onClick?.();
                  }
                }}
              />
              {item.options?.length && openItem === item.id ? (
                <div className="xp-ui-toolbar__dropdown">
                  <XpContextMenu items={item.options} />
                </div>
              ) : null}
            </div>
          ))}
          {blockIndex < blocks.length - 1 ? <div className="xp-ui-toolbar__divider" /> : null}
        </div>
      ))}
    </div>
  );
}
