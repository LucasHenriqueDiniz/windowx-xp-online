export interface MenuItem {
  type: "item";
  icon: string;
  text: string;
}

export interface MenuSeparator {
  type: "separator";
}

export interface SubMenu {
  type: "menu";
  icon: string;
  text: string;
  items: (MenuItem | MenuSeparator | SubMenu)[];
  bottom?: "initial";
}

export type StartMenuItem = MenuItem | MenuSeparator | SubMenu;

const icons = {
  empty: "/assets/icons/none.png",
  folder: "/assets/icons/Program Group.png",
  gear: "/assets/icons/Taskbar and Start Menu.png",
  accessibility: "/assets/icons/Accessibility Options.png",
  magnifier: "/assets/icons/Magnify.png",
  narrator: "/assets/icons/Narrator.png",
  cmd: "/assets/icons/Command prompt.png",
  calculator: "/assets/icons/calculator.png",
  notepad: "/assets/icons/notepad.png",
  paint: "/assets/icons/paint.png",
  wordpad: "/assets/icons/wordpad.png",
  mediaPlayer: "/assets/icons/Windows Media Player 8.png",
  messenger: "/assets/icons/Windows Messenger.png",
  internet: "/assets/icons/Internet Explorer 6.png",
  outlook: "/assets/icons/Outlook Express.png",
  network: "/assets/icons/network.png",
  setup: "/assets/icons/Network Setup Wizard.png",
  speaker: "/assets/icons/volume.png",
  info: "/assets/icons/System Information.png",
  restore: "/assets/icons/System Restore.png",
  search: "/assets/icons/Search.png",
  run: "/assets/icons/Run.png",
  catalog: "/assets/icons/Windows Catalog.png",
  update: "/assets/icons/Theme.png",
  minesweeper: "/assets/icons/Minesweeper.png",
  solitaire: "/assets/icons/Solitaire.png",
  spider: "/assets/icons/Spider Solitaire.png",
  pinball: "/assets/icons/Pinball.png",
};

export const MyRecentDocuments: StartMenuItem[] = [
  {
    type: "item",
    icon: icons.empty,
    text: "(Empty)",
  },
];

export const ConnectTo: StartMenuItem[] = [
  {
    type: "item",
    icon: icons.network,
    text: "Show all connections",
  },
  {
    type: "item",
    icon: icons.setup,
    text: "Network Setup Wizard",
  },
];

export const AllPrograms: StartMenuItem[] = [
  {
    type: "item",
    icon: icons.gear,
    text: "Set Program Access and Defaults",
  },
  {
    type: "item",
    icon: icons.catalog,
    text: "Windows Catalog",
  },
  {
    type: "item",
    icon: icons.update,
    text: "Windows Update",
  },
  {
    type: "separator",
  },
  {
    type: "menu",
    icon: icons.folder,
    text: "Accessories",
    items: [
      {
        type: "menu",
        icon: icons.folder,
        text: "Accessibility",
        bottom: "initial",
        items: [
          { type: "item", icon: icons.accessibility, text: "Accessibility Wizard" },
          { type: "item", icon: icons.magnifier, text: "Magnifier" },
          { type: "item", icon: icons.narrator, text: "Narrator" },
        ],
      },
      { type: "item", icon: icons.cmd, text: "Command Prompt" },
      { type: "item", icon: icons.calculator, text: "Calculator" },
      { type: "item", icon: icons.notepad, text: "Notepad" },
      { type: "item", icon: icons.paint, text: "Paint" },
      { type: "item", icon: icons.wordpad, text: "WordPad" },
    ],
  },
  {
    type: "menu",
    icon: icons.folder,
    text: "Games",
    items: [
      { type: "item", icon: icons.minesweeper, text: "Minesweeper" },
      { type: "item", icon: icons.solitaire, text: "Solitaire" },
      { type: "item", icon: icons.spider, text: "Spider Solitaire" },
      { type: "item", icon: icons.pinball, text: "3D Pinball" },
    ],
  },
  {
    type: "menu",
    icon: icons.folder,
    text: "Internet",
    items: [
      { type: "item", icon: icons.internet, text: "Internet Explorer" },
      { type: "item", icon: icons.outlook, text: "Outlook Express" },
      { type: "item", icon: icons.messenger, text: "Windows Messenger" },
      { type: "item", icon: icons.mediaPlayer, text: "Windows Media Player" },
    ],
  },
  {
    type: "menu",
    icon: icons.folder,
    text: "System Tools",
    items: [
      { type: "item", icon: icons.speaker, text: "Volume Control" },
      { type: "item", icon: icons.info, text: "System Information" },
      { type: "item", icon: icons.restore, text: "System Restore" },
      { type: "item", icon: icons.search, text: "Search" },
      { type: "item", icon: icons.run, text: "Run..." },
    ],
  },
];
