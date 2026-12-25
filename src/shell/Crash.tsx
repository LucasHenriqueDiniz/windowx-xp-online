"use client";
import { Component, type ReactNode } from "react";
import { Icon } from "@/art/Icon";
import { tr } from "@/lib/i18n";

/** Se um programa quebrar, só a janela dele para. A área de trabalho continua. */
export class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="message" role="alert">
        <div className="words"><Icon name="error" size={32} /><p>{tr("Este programa encontrou um problema e precisou ser fechado. O resto continua aberto.", "This program has encountered a problem and needed to close. Everything else is still open.")}</p></div>
        <div className="actions"><button type="button" className="btn main" onClick={() => location.reload()}>{tr("Recarregar", "Reload")}</button></div>
      </div>
    );
  }
}
