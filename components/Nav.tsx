"use client";
import { usePathname } from "next/navigation";
const LINKS = [["/", "Dashboard"], ["/estimate", "New estimate"], ["/scenarios", "Saved scenarios"], ["/compare", "Compare"], ["/how-we-decide", "How we decide"], ["/settings", "Settings and about"]];
export default function Nav() {
  const path = usePathname();
  return (
    <nav className="flex flex-wrap items-center gap-1 bg-slate-900 p-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:flex-col md:items-stretch md:p-4">
      <strong className="mr-3 px-3 text-lg text-white md:mb-4">CloudWise</strong>
      {LINKS.map(([href, label]) => <a key={href} href={href} aria-current={path === href ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm ${path === href ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>{label}</a>)}
    </nav>
  );
}
