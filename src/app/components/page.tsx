"use client";

import { useState, type ReactNode } from "react";
import { Folder, InternetExplorer, MyComputer, MyDocuments } from "../../../public/assets/icons";
import { ContextMenu, DesktopIcon, type ContextMenuItem } from "@/components/desktop";
import {
  XPButton,
  XPCheckbox,
  XPFieldRow,
  XPFieldRowStacked,
  XPGroupBox,
  XPInput,
  XPProgress,
  XPRadio,
  XPSelect,
  XPStatusBar,
  XPTabs,
  XPTreeView,
  XPWindowContent,
  XPWindowFrame,
  type XPTabItem,
} from "@/components/foundation";
import { StartMenu, Taskbar } from "@/components/navigation";
import { WindowShell, WindowStatusBar } from "@/components/shell";
import { XpComboBox, XpMenuBar, type XpContextMenuItem } from "@/components/UI";
import "./components.css";

const nativeSections = [
  { id: "overview", label: "Overview", origin: "Reference" },
  { id: "foundation", label: "Foundation", origin: "XP.css" },
  { id: "window-shell", label: "Window Shell", origin: "Product" },
  { id: "desktop", label: "Desktop", origin: "Product" },
  { id: "navigation", label: "Navigation", origin: "Product" },
  { id: "custom-xp-like", label: "Custom XP-like", origin: "Custom" },
] as const;

const wallpaperTabs: XPTabItem[] = [
  { id: "desktop", label: "Desktop", content: <p>Wallpaper selection, icon layout and background preview.</p> },
  { id: "appearance", label: "Appearance", content: <p>Window colors, fonts and shell sizing live here.</p> },
  { id: "settings", label: "Settings", content: <p>Display resolution, monitor profile and hardware tuning.</p> },
];

const treeNodes = [
  {
    id: "desktop",
    label: "Desktop",
    defaultExpanded: true,
    children: [
      { id: "computer", label: "My Computer" },
      {
        id: "documents",
        label: "My Documents",
        defaultExpanded: true,
        children: [
          { id: "music", label: "My Music" },
          { id: "pictures", label: "My Pictures" },
        ],
      },
      { id: "network", label: "My Network Places" },
    ],
  },
];

const menuItems: Array<{
  id: string;
  label?: string;
  options?: XpContextMenuItem[];
  onClick?: () => void;
}> = [
  {
    id: "file",
    label: "File",
    options: [
      { id: "new", label: "New Window" },
      { id: "open", label: "Open" },
      { id: "exit", label: "Exit" },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    options: [
      { id: "copy", label: "Copy" },
      { id: "paste", label: "Paste", disabled: true },
    ],
  },
  {
    id: "view",
    label: "View",
    options: [
      { id: "icons", label: "Icons" },
      { id: "list", label: "List" },
      { id: "details", label: "Details", checked: true },
    ],
  },
  { id: "help", label: "Help", onClick: () => {} },
];

const desktopMenuItems: ContextMenuItem[] = [
  { id: "open", label: "Open" },
  { id: "rename", label: "Rename" },
  { id: "separator-1", separator: true },
  { id: "properties", label: "Properties" },
];

const startMenuLeft = [
  { id: "ie", label: "Internet", icon: InternetExplorer.src, description: "Browse the Web" },
  { id: "docs", label: "My Documents", icon: MyDocuments.src, description: "Open personal files" },
  { id: "folder", label: "Windows Explorer", icon: Folder.src },
];

const startMenuRight = [
  { id: "computer", label: "My Computer", icon: MyComputer.src },
  { id: "documents", label: "My Documents", icon: MyDocuments.src },
  { id: "control-panel", label: "Control Panel", icon: Folder.src },
];

function Section({
  id,
  title,
  origin,
  children,
}: {
  id: string;
  title: string;
  origin: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="component-ref__section">
      <header className="component-ref__section-header">
        <h2>{title}</h2>
        <span className={`component-ref__badge component-ref__badge--${origin.toLowerCase().replace(".", "")}`}>
          {origin}
        </span>
      </header>
      <div className="component-ref__section-body">{children}</div>
    </section>
  );
}

export default function ComponentsPage() {
  const [checkboxValue, setCheckboxValue] = useState(true);
  const [radioValue, setRadioValue] = useState("stretch");
  const [selectValue, setSelectValue] = useState("stretch");
  const [comboValue, setComboValue] = useState("Bliss");
  const [activeTab, setActiveTab] = useState("desktop");

  return (
    <div className="component-ref">
      <div className="component-ref__shell">
        <header className="component-ref__hero" id="overview">
          <div>
            <p className="component-ref__eyebrow">Windows XP Component Reference</p>
            <h1>Lightweight isolated mocks</h1>
            <p className="component-ref__summary">
              Esta rota usa <code>xp.css</code> como base principal. Componentes nativos ficam o mais perto
              possivel do pacote, e so entram wrappers ou CSS manual onde o projeto realmente precisa completar
              comportamento que o pacote nao cobre.
            </p>
          </div>
          <nav className="component-ref__nav" aria-label="Component sections">
            {nativeSections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="component-ref__nav-item">
                <span>{section.label}</span>
                <span className="component-ref__nav-origin">{section.origin}</span>
              </a>
            ))}
          </nav>
        </header>

        <div className="component-ref__stack">
          <Section id="foundation" title="Foundation" origin="XP.css">
            <div className="component-ref__demo-grid">
              <article className="component-ref__card">
                <h3>Buttons</h3>
                <div className="component-ref__row">
                  <XPButton primary>OK</XPButton>
                  <XPButton>Cancel</XPButton>
                  <XPButton pressed>Pressed</XPButton>
                  <XPButton disabled>Disabled</XPButton>
                </div>
              </article>

              <article className="component-ref__card">
                <h3>Form fields</h3>
                <XPGroupBox title="Desktop">
                  <div className="component-ref__form-stack">
                    <XPFieldRowStacked>
                      <span>Folder name</span>
                      <XPInput defaultValue="Shared Documents" />
                    </XPFieldRowStacked>
                    <XPFieldRowStacked>
                      <span>Description</span>
                      <XPInput
                        multiline
                        rows={4}
                        defaultValue="Used for lightweight XP.css demos without loading the multiplayer shell."
                      />
                    </XPFieldRowStacked>
                    <XPFieldRow className="component-ref__choice-row">
                      <XPCheckbox
                        label="Align icons to grid"
                        checked={checkboxValue}
                        onChange={setCheckboxValue}
                      />
                      <XPCheckbox label="Auto arrange" checked={false} onChange={() => {}} />
                    </XPFieldRow>
                    <XPFieldRow className="component-ref__choice-row">
                      <XPRadio
                        label="Stretch"
                        name="wallpaper-position"
                        checked={radioValue === "stretch"}
                        onChange={() => setRadioValue("stretch")}
                      />
                      <XPRadio
                        label="Center"
                        name="wallpaper-position"
                        checked={radioValue === "center"}
                        onChange={() => setRadioValue("center")}
                      />
                      <XPRadio
                        label="Tile"
                        name="wallpaper-position"
                        checked={radioValue === "tile"}
                        onChange={() => setRadioValue("tile")}
                      />
                    </XPFieldRow>
                    <XPFieldRow className="component-ref__choice-row">
                      <XPSelect
                        value={selectValue}
                        onChange={(event) => setSelectValue(event.target.value)}
                        options={[
                          { value: "stretch", label: "Stretch" },
                          { value: "center", label: "Center" },
                          { value: "tile", label: "Tile" },
                        ]}
                      />
                    </XPFieldRow>
                  </div>
                </XPGroupBox>
              </article>
              <article className="component-ref__card">
                <h3>Tabs</h3>
                <XPTabs tabs={wallpaperTabs} activeTab={activeTab} onChange={setActiveTab} />
              </article>

              <article className="component-ref__card">
                <h3>Tree view</h3>
                <XPTreeView nodes={treeNodes} />
              </article>

              <article className="component-ref__card">
                <h3>Progress</h3>
                <div className="component-ref__progress-stack">
                  <XPProgress value={36} />
                  <XPProgress value={72} />
                  <XPProgress />
                </div>
              </article>
            </div>
          </Section>

          <Section id="window-shell" title="Window Shell" origin="Product">
            <div className="component-ref__window-demo">
              <div className="component-ref__window-stack">
                <div className="component-ref__card">
                  <h3>Foundation primitive</h3>
                  <XPWindowFrame title="My Computer" icon={MyComputer.src}>
                    <XPWindowContent>
                      <div className="component-ref__window-copy">
                        <p>
                          `XPWindowFrame` fica restrito a moldura, title bar, body e status bar opcional.
                        </p>
                      </div>
                    </XPWindowContent>
                    <XPStatusBar text="3 object(s)" panels={[{}, { width: 120, content: "Local Disk (C:)" }]} />
                  </XPWindowFrame>
                </div>

                <div className="component-ref__card">
                  <h3>Shell composition</h3>
                  <WindowShell
                    title="My Computer"
                    icon={MyComputer.src}
                    subtitle="This is a product-level shell composition built on top of foundation primitives."
                    statusBar={
                      <WindowStatusBar>
                        <XPStatusBar text="3 object(s)" panels={[{}, { width: 120, content: "Local Disk (C:)" }]} />
                      </WindowStatusBar>
                    }
                  >
                    <XPWindowContent>
                      <div className="component-ref__window-copy">
                        <ul>
                          <li>WindowTitleBar and WindowActions are shell components</li>
                          <li>WindowShell composes layout decisions for the product</li>
                          <li>Foundation stays thin and reusable underneath</li>
                        </ul>
                      </div>
                    </XPWindowContent>
                  </WindowShell>
                </div>
              </div>
            </div>
          </Section>

          <Section id="desktop" title="Desktop" origin="Product">
            <div className="component-ref__demo-grid">
              <article className="component-ref__card">
                <h3>DesktopIcon</h3>
                <div className="component-ref__desktop-icons">
                  <DesktopIcon icon={MyComputer.src} label="My Computer" selected />
                  <DesktopIcon icon={MyDocuments.src} label="My Documents" />
                </div>
              </article>

              <article className="component-ref__card">
                <h3>ContextMenu</h3>
                <p className="component-ref__note">
                  Componente do ambiente desktop. Alinha ao XP, mas nao e primitive nativa do pacote.
                </p>
                <div className="component-ref__extra-frame">
                  <ContextMenu items={desktopMenuItems} />
                </div>
              </article>
            </div>
          </Section>

          <Section id="navigation" title="Navigation" origin="Product">
            <div className="component-ref__demo-grid">
              <article className="component-ref__card">
                <h3>Taskbar</h3>
                <Taskbar
                  items={[
                    { id: "computer", label: "My Computer", icon: MyComputer.src, active: true },
                    { id: "docs", label: "My Documents", icon: MyDocuments.src },
                  ]}
                />
              </article>

              <article className="component-ref__card">
                <h3>StartMenu</h3>
                <StartMenu leftItems={startMenuLeft} rightItems={startMenuRight} />
              </article>
            </div>
          </Section>

          <Section id="custom-xp-like" title="Custom XP-like" origin="Custom">
            <div className="component-ref__demo-grid">
              <article className="component-ref__card">
                <h3>Menu bar</h3>
                <p className="component-ref__note">
                  O pacote nao entrega menu bar classica. Aqui entra implementacao propria, mas com linguagem visual
                  alinhada ao XP.
                </p>
                <div className="component-ref__extra-frame">
                  <XpMenuBar items={menuItems} />
                </div>
              </article>

              <article className="component-ref__card">
                <h3>Combo box</h3>
                <p className="component-ref__note">
                  O pacote cobre <code>select</code>, mas nao um combo editavel com dropdown custom.
                </p>
                <div className="component-ref__combo-wrap">
                  <XpComboBox
                    value={comboValue}
                    onChange={setComboValue}
                    options={[
                      { value: "Bliss", label: "Bliss" },
                      { value: "Autumn", label: "Autumn" },
                      { value: "Tulips", label: "Tulips" },
                    ]}
                  />
                </div>
              </article>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
