import Image from "next/image";
import Link from "next/link";

const groups = [
  {
    label: "AS 접수·처리",
    items: [
      { href: "/request", label: "AS 접수" },
      { href: "/admin", label: "관리자 모니터링" },
    ],
  },
  {
    label: "설비 관리",
    items: [{ href: "/equipment", label: "설비 현황" }],
  },
];

export function Nav() {
  return (
    <aside className="flex h-full w-[238px] shrink-0 flex-col bg-gradient-to-b from-[#0e3c70] to-[#0b3460] text-white shadow-[2px_0_18px_rgba(14,60,112,0.18)]">
      <div className="flex items-center gap-3 border-b border-white/15 px-[18px] py-[18px]">
        <Image
          src="/logo.png"
          alt="삼천리 SL&C"
          width={32}
          height={32}
          className="h-8 w-8 brightness-0 invert"
        />
        <div>
          <b className="block text-[15px] font-extrabold tracking-tight">
            삼천리 SL&amp;C
          </b>
          <span className="text-[11px] opacity-80">주방설비 AS 대시보드</span>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-2.5 py-2">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="mx-2.5 mb-1.5 mt-3.5 text-[10.5px] font-bold tracking-wide text-[#7fa6d6]">
              {group.label}
            </div>
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg px-2.5 py-2 text-sm font-medium text-[#cfe0f4] transition hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
