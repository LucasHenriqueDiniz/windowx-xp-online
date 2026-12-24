"use client";
import { Component, type ReactNode } from "react";
import { Icon } from "@/art/Sprite";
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
      <div className="crash" role="alert">
        <Icon name="error" size={40} />
        <p><strong>{tr("Este programa parou de funcionar.", "This program has stopped working.")}</strong>{tr("O resto continua aberto. Recarregar a página costuma resolver.", "Everything else is still open. Reloading the page usually fixes it.")}</p>
        <button type="button" className="btn main" onClick={() => location.reload()}>{tr("Recarregar", "Reload")}</button>
      </div>
    );
  }
}
