import Image from "next/image";
import "./WindowsLogo.css";

export default function WindowsLogo() {
  return (
    <div className="windows-logo">
      <div className="windows-logo__flex">
        <p className="windows-logo__top">Microsoft</p>
        <Image
          src="/assets/logo-main.png"
          alt="Windows"
          width={26}
          height={26}
          className="windows-logo__icon"
          priority
        />
      </div>
      <p className="windows-logo__mid">
        Windows<span>XP</span>
      </p>
      <p className="windows-logo__bottom">Professional</p>
    </div>
  );
}
