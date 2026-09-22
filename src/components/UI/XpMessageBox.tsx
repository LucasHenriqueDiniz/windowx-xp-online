"use client";

import Image from "next/image";
import { WarningDialog } from "../../../public/assets/icons";
import XpButton from "./XpButton";
import XpWindowContainer from "./XpWindowContainer";
import XpWindowContent from "./XpWindowContent";
import XpText from "./XpText";
import "./XpPrimitives.css";

interface XpMessageBoxProps {
  title: string;
  message: string;
  icon?: string;
  actions?: string[];
}

export default function XpMessageBox({
  title,
  message,
  icon = WarningDialog.src,
  actions = ["OK"],
}: XpMessageBoxProps) {
  return (
    <XpWindowContainer title={title} icon={icon} active>
      <XpWindowContent>
        <div className="xp-ui-message-box">
          <div className="xp-ui-message-box__body">
            <Image src={icon} alt="" width={32} height={32} />
            <XpText variant="body">{message}</XpText>
          </div>
          <div className="xp-ui-message-box__actions">
            {actions.map((action, index) => (
              <XpButton key={action} primary={index === 0}>
                {action}
              </XpButton>
            ))}
          </div>
        </div>
      </XpWindowContent>
    </XpWindowContainer>
  );
}
