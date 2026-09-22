"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Window from "@/components/Window/Window";
import { WindowPropertiesProps } from "@/types/window-properties";
import GoogleSearchPage from "./GoogleSearchPage";

const ieIcons = {
  browser: "/assets/icons/Internet Explorer 6.png",
  back: "/assets/icons/back-round.png",
  forward: "/assets/icons/forward-round.png",
  home: "/assets/icons/home.png",
  search: "/assets/icons/Search.png",
  favorites: "/assets/icons/Favorite.png",
  history: "/assets/icons/history.png",
  mail: "/assets/icons/mail.png",
  printer: "/assets/icons/printer.png",
  msn: "/assets/icons/msn.png",
  page: "/assets/icons/info_paper.png",
};

const ToolbarButton = ({
  icon,
  text,
  onClick,
  disabled = false,
}: {
  icon?: string;
  text: string;
  onClick: () => void;
  disabled?: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-full min-w-[54px] items-center rounded-sm border border-transparent px-1 hover:border-[#7f9db9] hover:bg-[#eaf3ff] ${
        disabled ? "opacity-50 grayscale" : ""
      }`}
    >
      {icon ? <Image src={icon} alt="" width={20} height={20} /> : <span className="w-5 text-center text-sm text-[#1b3f91]">■</span>}
      <span className="ml-1 text-[11px] text-[#1f1f1f]">{text}</span>
    </button>
  );
};

const InternetExplorer: React.FC<WindowPropertiesProps> = (props) => {
  const [url, setUrl] = useState("google");
  const [history, setHistory] = useState<string[]>(["google"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const addressInputRef = useRef<HTMLInputElement>(null);

  const navigate = (newUrl: string) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(newUrl);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setUrl(newUrl);
  };

  const handleGo = () => {
    const input = addressInputRef.current;
    if (!input) {
      return;
    }

    let nextUrl = input.value.trim();
    if (!nextUrl) {
      return;
    }

    if (!nextUrl.startsWith("http://") && !nextUrl.startsWith("https://")) {
      nextUrl = `https://${nextUrl}`;
    }

    navigate(nextUrl);
  };

  const handleSearch = (query: string) => {
    navigate(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setUrl(history[historyIndex - 1]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setUrl(history[historyIndex + 1]);
    }
  };

  const refresh = () => {
    if (url !== "google" && iframeRef.current) {
      iframeRef.current.src = url;
    }
  };

  const goHome = () => navigate("google");

  return (
    <Window {...props} title="Internet Explorer" icon={ieIcons.browser}>
      <div className="flex h-full flex-col bg-[#ece9d8] text-sm">
        <div className="flex border-b border-[#aca899] bg-[#ece9d8] select-none">
          {["File", "Edit", "View", "Favorites", "Tools", "Help"].map((item) => (
            <div key={item} className="px-2 py-0.5 text-[12px] hover:bg-[#316ac5] hover:text-white">
              {item}
            </div>
          ))}
        </div>

        <div className="flex h-10 items-center gap-[2px] border-b border-[#c7c5b6] bg-[#f7f7f0] px-1">
          <ToolbarButton icon={ieIcons.back} text="Back" onClick={goBack} disabled={historyIndex === 0} />
          <ToolbarButton icon={ieIcons.forward} text="Forward" onClick={goForward} disabled={historyIndex >= history.length - 1} />
          <ToolbarButton text="Stop" onClick={() => {}} />
          <ToolbarButton text="Refresh" onClick={refresh} />
          <ToolbarButton icon={ieIcons.home} text="Home" onClick={goHome} />
          <div className="mx-1 h-full w-px bg-[#b8b4a6]" />
          <ToolbarButton icon={ieIcons.search} text="Search" onClick={() => {}} />
          <ToolbarButton icon={ieIcons.favorites} text="Favorites" onClick={() => {}} />
          <ToolbarButton icon={ieIcons.history} text="History" onClick={() => {}} />
          <div className="mx-1 h-full w-px bg-[#b8b4a6]" />
          <ToolbarButton icon={ieIcons.mail} text="Mail" onClick={() => {}} />
          <ToolbarButton icon={ieIcons.printer} text="Print" onClick={() => {}} />
          <ToolbarButton icon={ieIcons.msn} text="MSN" onClick={() => {}} />
        </div>

        <div className="flex h-8 items-center border-b border-[#c7c5b6] bg-[#ece9d8] px-1">
          <span className="mr-2 text-[11px] text-[#5f5a4b]">Address</span>
          <div className="flex h-6 flex-1 items-center border border-[#7f9db9] bg-white">
            <Image src={ieIcons.page} alt="" width={16} height={16} className="mx-1" />
            <input
              ref={addressInputRef}
              type="text"
              defaultValue={url === "google" ? "" : url}
              onKeyDown={(event) => event.key === "Enter" && handleGo()}
              className="h-full flex-1 text-sm outline-none"
            />
          </div>
          <button onClick={handleGo} className="ml-1 h-6 border border-[#7f9db9] bg-[#f7f7f0] px-2 text-[11px] hover:bg-[#eaf3ff]">
            Go
          </button>
        </div>

        <div className="flex-1 border-t border-[#7f9db9] bg-white">
          {url === "google" ? (
            <GoogleSearchPage onSearch={handleSearch} />
          ) : (
            <iframe
              ref={iframeRef}
              src={url}
              className="h-full w-full border-none"
              title="Internet Explorer"
              sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-same-origin allow-scripts"
              referrerPolicy="no-referrer"
            />
          )}
        </div>

        <div className="flex h-5 items-center border-t border-[#c7c5b6] bg-[#ece9d8] px-1 text-[11px]">
          <Image src={ieIcons.browser} alt="" width={16} height={16} className="mr-1" />
          <span>Internet</span>
        </div>
      </div>
    </Window>
  );
};

export default InternetExplorer;
