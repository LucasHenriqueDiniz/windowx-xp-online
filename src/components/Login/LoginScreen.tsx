"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import WindowsLogo from "../WindowsLogo/WindowsLogo";
import "./login.css";
import XpTooltip from "../Tooltip/XpTooltip";

interface LoginScreenProps {
  onLogin: (mode: "local" | "online", username?: string) => void;
}

type AccountState = "idle" | "active" | "logging-in";

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [localState, setLocalState] = useState<AccountState>("active");
  const [onlineState, setOnlineState] = useState<AccountState>("idle");
  const [username, setUsername] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [welcomeMode, setWelcomeMode] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const onlineInputRef = useRef<HTMLInputElement>(null);
  const tooltipButtonRef = useRef<HTMLButtonElement>(null);

  const doLogin = (mode: "local" | "online", name?: string) => {
    if (loggingIn) return;

    setWelcomeMode(true);
    setLoggingIn(true);

    if (mode === "online") {
      setOnlineState("logging-in");
      setLocalState("idle");
    } else {
      setLocalState("logging-in");
      setOnlineState("idle");
    }

    setTimeout(() => onLogin(mode, name), 2500);
  };

  const activateLocal = () => {
    if (loggingIn) return;
    if (localState === "active") {
      doLogin("local");
      return;
    }

    setLocalState("active");
    setOnlineState("idle");
    setShowTooltip(false);
  };

  const activateOnline = () => {
    if (loggingIn) return;
    setOnlineState("active");
    setLocalState("idle");
    setShowTooltip(false);
  };

  const handleOnlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed) doLogin("online", trimmed);
  };

  return (
    <div className="login-screen">
      <div className="login-screen__top" />

      <div className="login-screen__center">
        <div className="login-screen__instructions">
          {welcomeMode ? (
            <span className="welcome-text">Welcome</span>
          ) : (
            <>
              <div className="login-screen__logo-wrap">
                <WindowsLogo />
              </div>
              <span className="login-screen__instructions-text">
                To begin, click your user name
              </span>
            </>
          )}
        </div>

        <div className="login-screen__accounts">
          {(!loggingIn || localState === "logging-in") && (
            <div
              className={`login-account ${localState}`}
              onClick={activateLocal}
            >
              <div className="login-account__photo">
                <Image
                  src="/assets/user-pictures/Cat.png"
                  alt="Local"
                  fill
                  sizes="72px"
                />
              </div>

              <div className="login-account__content">
                <span
                  className={
                    localState === "active" || localState === "logging-in"
                      ? "login-account__name-active"
                      : "login-account__name-inactive"
                  }
                >
                  Local
                </span>

                {localState === "active" && !loggingIn && (
                  <>
                    <span className="login-account__prompt">Click your picture to log on</span>
                  </>
                )}

                {localState === "logging-in" && (
                  <span className="login-account__loading">
                    Loading your personal settings...
                  </span>
                )}
              </div>
            </div>
          )}

          {(!loggingIn || onlineState === "logging-in") && (
            <div
              className={`login-account ${onlineState}`}
              onClick={activateOnline}
            >
              <div className="login-account__photo">
                <Image
                  src="/assets/user-pictures/Butterfly.png"
                  alt="Online"
                  fill
                  sizes="72px"
                />
              </div>

              <div className="login-account__content">
                <span
                  className={
                    onlineState === "active" || onlineState === "logging-in"
                      ? "login-account__name-active"
                      : "login-account__name-inactive"
                  }
                >
                  Online
                </span>

                {onlineState === "active" && !loggingIn && (
                  <>
                    <span className="login-account__prompt">Type your name</span>

                    <form
                      className="login-account__pw-row"
                      onSubmit={handleOnlineSubmit}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        ref={onlineInputRef}
                        className="login-account__pw-input"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />

                      <button
                        className="login-account__btn-submit"
                        type="submit"
                        disabled={!username.trim()}
                        aria-label="Log on to Online"
                      >
                        <svg
                          className="login-account__btn-submit-arrow"
                          viewBox="0 0 16 16"
                          aria-hidden="true"
                        >
                          <path
                            d="M2.5 8h7.5M7.5 4.5L11.5 8l-4 3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="square"
                            strokeLinejoin="miter"
                          />
                        </svg>
                      </button>

                      <button
                        ref={tooltipButtonRef}
                        className="login-account__btn-hint"
                        type="button"
                        aria-label="Show help"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowTooltip((value) => !value);
                        }}
                      >
                        ?
                      </button>

                      {showTooltip && (
                        <XpTooltip
                          className="login-account__tooltip"
                          placement="bottom"
                          anchorRef={onlineInputRef}
                          title="Don't know what this is?"
                          onClose={() => setShowTooltip(false)}
                        >
                          <p>
                            This is the name shown next to your cursor for other people using this desktop.
                          </p>
                          <p>
                            Type the name you want others to see while you move around the system.
                          </p>
                        </XpTooltip>
                      )}
                    </form>
                  </>
                )}

                {onlineState === "logging-in" && (
                  <span className="login-account__loading">
                    Loading your personal settings...
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="login-screen__bottom">
        <button className="login-screen__turn-off" type="button">
          <Image
            src="/assets/icons/Shut down.png"
            alt="Shut down"
            width={32}
            height={32}
            className="login-screen__turn-off-icon-img"
          />
          <span className="login-screen__turn-off-label">
            Turn off computer
          </span>
        </button>

        <div className="login-screen__login-info">
          After you log on, you can add or change accounts.
          <br />
          Just go to Control Panel and click User Accounts.
        </div>
      </div>
    </div>
  );
}
