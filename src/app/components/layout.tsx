import "xp.css/dist/XP.css";
import "./xpcss-overrides.css";

export default function ComponentsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="xp-css-docs">{children}</div>;
}
