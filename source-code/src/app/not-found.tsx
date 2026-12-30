import Link from "next/link";
import { Gamepad2, Home, Search } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="glass-card max-w-md p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
            <Gamepad2 className="h-7 w-7" />
          </div>
          <p className="mt-4 font-mono text-sm font-bold text-cyan-400">ERROR 404</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">
            Halaman Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Halaman atau kode invoice yang Anda cari tidak tersedia atau telah dipindahkan.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-primary">
              <Home className="h-4 w-4" />
              Beranda
            </Link>
            <Link href="/track" className="btn-secondary">
              <Search className="h-4 w-4" />
              Lacak Pesanan
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
