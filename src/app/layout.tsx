import type { Metadata } from "next";
import Link from "next/link";
import { wikiAssets } from "@/data/wikiAssets";
import { Chakra_Petch, Inter } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  weight: "700",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "VCT 2027 Wiki | Đội tuyển và tuyển thủ VALORANT",
  description:
    "Wiki fan-made tiếng Việt về đội hình VCT 2027, tuyển thủ VALORANT và lịch sử thành tích VCT 2021–2026.",
  icons: { icon: wikiAssets.site.icon },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${chakraPetch.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0b1117] text-[#ece8e1] selection:bg-[#ff4655]/30 selection:text-white">
        <Navbar />
        <main className="w-full min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="mt-16 border-t border-[#1f2d3a] bg-[#080d12]">
          <div className="w-full px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Brand */}
              <div className="md:col-span-4 space-y-2.5">
                <p className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  VCT <span className="text-[#ff6572]">2027</span> Wiki
                </p>
                <p className="max-w-sm text-sm leading-relaxed text-[#8b9bb4]">
                  Cơ sở dữ liệu cộng đồng chuyên lưu trữ lịch sử VALORANT Champions Tour (2021–2027) và cập nhật đội hình chính thức của các đội tuyển tham dự mùa giải 2027.
                </p>
              </div>

              {/* Navigation & Scope */}
              <div className="md:col-span-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-white">
                  Khám phá
                </p>
                <ul className="space-y-1.5 text-sm text-[#8b9bb4]">
                  <li>
                    <Link href="/" className="hover:text-white transition-colors">
                      Trang chủ — VCT 2027 Hub
                    </Link>
                  </li>
                  <li>
                    <Link href="/teams" className="hover:text-white transition-colors">
                      Danh mục đội tuyển
                    </Link>
                  </li>
                  <li>
                    <Link href="/players" className="hover:text-white transition-colors">
                      Hồ sơ tuyển thủ
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Data Scope & Legal */}
              <div className="md:col-span-5 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-white">
                  Phạm vi dữ liệu &amp; Bản quyền
                </p>
                <div className="space-y-2 text-xs leading-relaxed text-[#8b9bb4]">
                  <p>
                    <strong className="text-[#cbd5e1]">Chuẩn thống kê:</strong> Tổng hợp thành tích từ các giải VCT Tier-1 chính thức giai đoạn 2021–2027 (Champions, Masters, LOCK//IN và International Leagues từ 2023). Không tính Challengers 2021–2022 và vòng loại LCQ.
                  </p>
                  <p>
                    <strong className="text-[#cbd5e1]">Miễn trừ trách nhiệm:</strong> VCT 2027 Wiki là dự án cộng đồng phi lợi nhuận, không trực thuộc và không được bảo trợ bởi Riot Games. VALORANT, VALORANT Champions Tour cùng các nhãn hiệu liên quan thuộc quyền sở hữu của Riot Games, Inc. Logo các đội tuyển thuộc bản quyền của từng tổ chức tương ứng.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-[#1f2d3a]/80 pt-5 text-xs text-[#64748b]">
              <p>© 2026–2027 VCT 2027 Wiki · Dự án cộng đồng Tiếng Việt</p>
              <p className="font-mono-hud uppercase tracking-wider">
                Unofficial Fan Archive · Not Affiliated with Riot Games
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
