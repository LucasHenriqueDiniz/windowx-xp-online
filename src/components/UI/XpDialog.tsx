"use client";

import XpMessageBox from "./XpMessageBox";

interface XpDialogProps {
  title: string;
  message: string;
  icon?: string;
  actions?: string[];
}

export default function XpDialog(props: XpDialogProps) {
  return <XpMessageBox {...props} />;
}
