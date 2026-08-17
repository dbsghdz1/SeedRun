export default function GlassCard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <article className="glass h-44 p-5">{children}</article>;
}
