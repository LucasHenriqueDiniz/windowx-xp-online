"use client";

import Image from "next/image";

interface WindowTitleBarIconProps {
  src: string;
  alt?: string;
}

export default function WindowTitleBarIcon({ src, alt = "" }: WindowTitleBarIconProps) {
  return <Image src={src} alt={alt} width={16} height={16} />;
}
