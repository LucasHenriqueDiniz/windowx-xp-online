import React, { useState } from 'react';
import Image from 'next/image';
import { useDesktop } from "@/context/DesktopContext";
import { programLibrary } from "@/data/program-library";
import { AllProgramsArrow } from "../../../public/assets/start-menu";
import './StartMenu.css';
import { AllPrograms, ConnectTo, MyRecentDocuments, StartMenuItem } from './StartMenuData';

interface SubMenuProps {
  items: StartMenuItem[];
  onClick: (text: string) => void;
  left?: string;
  bottom?: string;
}

const SubMenu: React.FC<SubMenuProps> = ({ items, onClick, left, bottom }) => {
  const [hoverIndex, setHoverIndex] = useState(-1);
  const style: React.CSSProperties = {};
  if (left) style.left = left;
  if (bottom) style.bottom = bottom;

  return (
    <div className="sub_menu" style={style}>
      {items.map((item, index) => {
        if (item.type === 'separator') {
          return <div key={index} className="sub_menu__separator" />;
        }

        if (item.type === 'menu') {
          const isOpen = hoverIndex === index;
          return (
            <div
              key={index}
              className={`sub_menu__item${isOpen ? " is-open" : ""}`}
              onMouseEnter={() => setHoverIndex(index)}
            >
              <Image className="sub_menu__img" src={item.icon} alt="" width={16} height={16} />
              <div className="sub_menu__text">{item.text}</div>
              <div className="sub_menu__arrow" />
              {isOpen ? <SubMenu items={item.items} onClick={onClick} bottom={item.bottom} /> : null}
            </div>
          );
        }

        return (
          <div
            key={index}
            className={`sub_menu__item${hoverIndex === index ? " is-open" : ""}`}
            onMouseEnter={() => setHoverIndex(index)}
            onClick={() => onClick(item.text)}
          >
            <Image className="sub_menu__img" src={item.icon} alt="" width={16} height={16} />
            <div className="sub_menu__text">{item.text}</div>
          </div>
        );
      })}
    </div>
  );
};

interface ItemProps {
  style?: React.CSSProperties;
  text: string | React.ReactNode;
  icon: string;
  onClick?: (text: string) => void;
  children?: React.ReactNode;
  className?: string;
  hoverKey?: string;
}

const Item: React.FC<ItemProps> = ({ style, text, icon, onClick = () => {}, children, className = "", hoverKey }) => {
  function _onClick() {
    if (typeof text === 'string') {
      onClick(text);
    }
  }

  return (
    <div
      className={`menu__item ${className}`.trim()}
      style={style}
      data-hover-key={hoverKey}
      onClick={_onClick}
    >
      <Image className="menu__item__img" src={icon} alt={typeof text === 'string' ? text : ''} width={30} height={30} />
      <div className="menu__item__texts">
        <div className="menu__item__text ">{text}</div>
        {children}
      </div>
    </div>
  );
};

interface ItemsProps {
  items: { icon: string; text: string }[];
  onClick: (text: string) => void;
}

const Items: React.FC<ItemsProps> = ({ items, onClick }) => {
  return <>{items.map((item, i) => <Item key={i} {...item} onClick={onClick} />)}</>;
};

interface StartMenuProps {
  onClose: () => void;
}

const StartMenu: React.FC<StartMenuProps> = ({ onClose }) => {
  const [hovering, setHovering] = useState('');
  const { openProgram } = useDesktop();
  const iconFor = (programId: string, fallback: string) => programLibrary[programId]?.icon32 ?? programLibrary[programId]?.icon ?? fallback;

  const labelToProgramId: Record<string, string> = {
    Internet: "internet-explorer",
    "Internet Explorer": "internet-explorer",
    "E-mail": "outlook-express",
    "Outlook Express": "outlook-express",
    Minesweeper: "minesweeper",
    Notepad: "notepad",
    Paint: "paint",
    WordPad: "wordpad",
    Calculator: "calculator",
    "Command Prompt": "cmd",
    "Windows Catalog": "help",
    "Windows Update": "display-properties",
    "Windows Media Player": "windows-media-player",
    "Windows Messenger": "windows-messenger",
    "My Documents": "my-documents",
    "My Recent Documents": "my-recent-documents",
    "My Pictures": "my-pictures",
    "My Music": "my-music",
    "My Computer": "my-computer",
    "Control Panel": "control-panel",
    "Set Program Access and Defaults": "default-programs",
    "Connect To": "network-connections",
    "Printers and Faxes": "printers-faxes",
    "Help and Support": "help",
    Search: "search",
    "Run...": "run",
    "System Restore": "system-restore",
    "Volume Control": "display-properties",
    "System Information": "my-computer",
  };

  function onMouseOver(e: React.MouseEvent) {
    const item = (e.target as HTMLElement).closest('.menu__item[data-hover-key]');
    if (!item) return;
    const hoverKey = item.getAttribute('data-hover-key');
    if (hoverKey) {
      setHovering(hoverKey);
    }
  }

  const onClick = (text: string) => {
    const programId = labelToProgramId[text];
    if (programId && programLibrary[programId]) {
      openProgram(programId, { programId });
    }
    onClose();
  };
  return (
    <div className="start-menu">
      <header className="start-menu-header">
        <Image className="header__img" src="/assets/icons/Users.png" alt="avatar" width={42} height={42} />
        <span className="header__text">Online</span>
      </header>
      <section className="menu" onMouseOver={onMouseOver}>
        <hr className="orange-hr" />
        <div className="menu__left">
          <Item hoverKey="Internet" onClick={onClick} text="Internet" icon={iconFor("internet-explorer", "/assets/windowsIcons/ie.png")}>
            <div className="menu__item__subtext">Internet Explorer</div>
          </Item>
          <Item hoverKey="E-mail" onClick={onClick} text="E-mail" icon={iconFor("outlook-express", "/assets/windowsIcons/887(32x32).png")}>
            <div className="menu__item__subtext">Outlook Express</div>
          </Item>
          <div className="menu__separator" />
          <Items
            onClick={onClick}
            items={[
              { icon: iconFor("minesweeper", '/assets/minesweeper/mine-icon.png'), text: 'Minesweeper' },
              { icon: iconFor("notepad", '/assets/windowsIcons/327(32x32).png'), text: 'Notepad' },
              { icon: '/assets/windowsIcons/winamp.png', text: 'Winamp' },
              { icon: iconFor("paint", '/assets/windowsIcons/680(32x32).png'), text: 'Paint' },
              { icon: iconFor("windows-media-player", '/assets/windowsIcons/846(32x32).png'), text: 'Windows Media Player' },
              { icon: iconFor("windows-messenger", '/assets/windowsIcons/msn.png'), text: 'Windows Messenger' },
            ]}
          />
          <div style={{ flex: 1 }} />
          <div className="menu__separator" />
          <Item
            className="menu__item--all-programs"
            hoverKey="All Programs"
            style={hovering.includes('All Programs') ? { backgroundColor: '#2f71cd', color: '#FFF' } : {}}
            text={
              <div className="menu__item__all-programs-label">
                <span>All Programs</span>
                <Image className="menu__item__all-programs-arrow" src={AllProgramsArrow} alt="" width={16} height={16} />
              </div>
            }
            icon={'/assets/icons/Program Group.png'}
          >
            {hovering.includes('All Programs') && <SubMenu items={AllPrograms} onClick={onClick} />}
          </Item>
        </div>
        <div className="menu__right">
          <Item hoverKey="My Documents" text="My Documents" icon={iconFor("my-documents", '/assets/windowsIcons/308(32x32).png')} onClick={onClick} />
          <Item
            hoverKey="My Recent Documents"
            style={hovering === 'My Recent Documents' ? { backgroundColor: '#2f71cd', color: '#FFF' } : {}}
            text="My Recent Documents"
            icon={iconFor("my-recent-documents", '/assets/windowsIcons/301(32x32).png')}
          >
            <div style={{ borderLeftColor: hovering === 'My Recent Documents' ? '#FFF' : '#00136b' }} className="menu__arrow" />
            {hovering === 'My Recent Documents' && <SubMenu left="153px" items={MyRecentDocuments} onClick={onClick} />}
          </Item>
          <Items
            onClick={onClick}
            items={[
              { icon: iconFor("my-pictures", '/assets/windowsIcons/307(32x32).png'), text: 'My Pictures' },
              { icon: iconFor("my-music", '/assets/windowsIcons/550(32x32).png'), text: 'My Music' },
              { icon: iconFor("my-computer", '/assets/windowsIcons/676(32x32).png'), text: 'My Computer' },
            ]}
          />
          <div className="menu__separator" />
          <Items
            onClick={onClick}
            items={[
              { icon: iconFor("control-panel", '/assets/windowsIcons/300(32x32).png'), text: 'Control Panel' },
              { icon: iconFor("default-programs", '/assets/windowsIcons/227(32x32).png'), text: 'Set Program Access and Defaults' },
            ]}
          />
          <Item
            hoverKey="Connect To"
            style={hovering === 'Connect To' ? { backgroundColor: '#2f71cd', color: '#FFF' } : {}}
            text="Connect To"
            icon={iconFor("network-connections", '/assets/windowsIcons/309(32x32).png')}
          >
            <div style={{ borderLeftColor: hovering === 'Connect To' ? '#FFF' : '#00136b' }} className="menu__arrow" />
            {hovering === 'Connect To' && <SubMenu left="153px" items={ConnectTo} onClick={onClick} />}
          </Item>
          <Item hoverKey="Printers and Faxes" onClick={onClick} text="Printers and Faxes" icon={iconFor("printers-faxes", '/assets/windowsIcons/549(32x32).png')} />
          <div className="menu__separator" />
          <Items
            onClick={onClick}
            items={[
              { icon: iconFor("help", '/assets/windowsIcons/747(32x32).png'), text: 'Help and Support' },
              { icon: iconFor("search", '/assets/windowsIcons/299(32x32).png'), text: 'Search' },
              { icon: iconFor("run", '/assets/windowsIcons/743(32x32).png'), text: 'Run...' },
            ]}
          />
        </div>
      </section>
      <footer className="start-menu-footer">
        <div className="footer__item" onClick={() => onClick('Log Off')}>
          <Image className="footer__item__img" src={'/assets/icons/Log off.png'} alt="" width={22} height={22} />
          <span>Log Off</span>
        </div>
        <div className="footer__item" onClick={() => onClick('Turn Off Computer')}>
          <Image className="footer__item__img" src={'/assets/icons/Shut down.png'} alt="" width={22} height={22} />
          <span>Turn Off Computer</span>
        </div>
      </footer>
    </div>
  );
};

export default StartMenu;
