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
      {/* Browser extensions such as Grammarly can add attributes to body before hydration. */}
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-[#ece8e1] selection:bg-[#ff4655]/30 selection:text-white"
      >
        <Navbar />
        <main className="w-full min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="mt-16 border-t border-[#293545] bg-background">
          <div className="w-full px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid gap-8 sm:grid-cols-[2fr_1fr] lg:grid-cols-[3fr_2fr_5fr] lg:gap-12">
              <div className="space-y-3">
                <Link href="/" className="inline-block font-display text-2xl font-bold uppercase tracking-wide text-white">
                  VCT <span className="text-[#ff6572]">2027</span> Wiki
                </Link>
                <p className="max-w-sm text-sm leading-relaxed text-[#aab9cc]">
                  Wiki fan-made bằng tiếng Việt do cộng đồng người hâm mộ VALORANT xây dựng.
                </p>
              </div>

              <nav aria-labelledby="footer-nav-title" className="space-y-3">
                <h2 id="footer-nav-title" className="text-sm font-semibold text-white">Tra cứu</h2>
                <ul className="space-y-2 text-sm text-[#aab9cc]">
                  <li><Link href="/#doi-tuyen" className="hover:text-white hover:underline">Đội hình VCT 2027</Link></li>
                  <li><Link href="/teams" className="hover:text-white hover:underline">Danh mục đội tuyển</Link></li>
                  <li><Link href="/players" className="hover:text-white hover:underline">Hồ sơ tuyển thủ</Link></li>
                  <li><Link href="/schedule" className="hover:text-white hover:underline">Lịch thi đấu VCT 2027</Link></li>
                  <li><Link href="/h2h" className="hover:text-white hover:underline">So sánh đối đầu (H2H)</Link></li>
                </ul>
              </nav>

              <section aria-labelledby="footer-scope-title" className="max-w-[65ch] space-y-3 sm:col-span-2 lg:col-span-1">
                <h2 id="footer-scope-title" className="text-sm font-semibold text-white">Phạm vi dữ liệu</h2>
                <dl className="space-y-3 text-sm leading-relaxed text-[#aab9cc]">
                  <div>
                    <dt className="font-semibold text-[#ece8e1]">Lịch sử VCT 2021–2026</dt>
                    <dd>Tổng hợp kết quả Champions, Masters, LOCK//IN và các giải khu vực thuộc hệ thống VCT từ 2023. Riêng năm 2021 và 2022, wiki lược bỏ toàn bộ Challengers và Last Chance Qualifier (LCQ).</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#ece8e1]">Đội hình VCT 2027</dt>
                    <dd>Tra cứu riêng danh sách đội tuyển, tuyển thủ và ban huấn luyện của mùa 2027.</dd>
                  </div>
                </dl>
              </section>
            </div>

            <div className="mt-8 space-y-2 border-t border-[#293545] pt-5 text-xs leading-relaxed text-[#aab9cc]">
              <h2 className="font-semibold text-[#ece8e1]">Bản quyền và thương hiệu</h2>
              <p className="max-w-[95ch]">
                VCT 2027 Wiki là dự án fan-made độc lập, không liên kết với Riot Games. VALORANT, VALORANT Champions Tour và các tài sản thương hiệu liên quan thuộc về Riot Games, Inc. Logo các đội tuyển thuộc về các chủ sở hữu tương ứng.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
