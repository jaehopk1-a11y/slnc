import Link from "next/link";

const links = [
  { href: "/request", label: "AS 접수" },
  { href: "/admin", label: "관리자 모니터링" },
  { href: "/equipment", label: "설비 현황" },
];

export function Nav() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
        <span className="font-semibold text-slate-900">SL&C 주방설비 AS</span>
        <nav className="flex gap-4 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-slate-600 hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
