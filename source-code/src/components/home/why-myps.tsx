import Image from "next/image";
import { CalendarCheck, Gamepad2, Truck, Sparkles } from "lucide-react";

const BENEFITS = [
  {
    image: "/assets/images/isi3.png",
    title: "Game Sudah Terinstall",
    description:
      "EA FC 25, Spider-Man 2, Tekken 8, GTA V, sampai Forza Horizon 5 sudah siap di penyimpanan. Begitu konsol dinyalakan, bisa langsung main tanpa tunggu download.",
  },
  {
    image: "/assets/images/isi2.png",
    title: "Booking Cepat & Jelas",
    description:
      "Stok dan total biaya langsung muncul sebelum pesan. Kamu tinggal pilih mau diantar kurir ke alamat atau ambil sendiri di store.",
  },
  {
    image: "/assets/images/isi1.png",
    title: "Unit Dicek Sebelum Kirim",
    description:
      "Setiap stik, kabel HDMI, dan kipas konsol kami cek dulu sebelum keluar gudang. Kalau ada kendala saat pasang ke TV, tinggal chat admin di WhatsApp.",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Gamepad2,
    title: "Pilih Konsol & Tanggal",
    desc: "Tentukan unit PlayStation, Xbox, atau Switch serta durasi sewa (minimal 1 hari).",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Isi Data & Bayar",
    desc: "Pilih antar atau pickup, masukkan kode promo bila ada, lalu bayar lewat QRIS, bank, e-wallet, atau tunai.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Konfirmasi & Serah Terima",
    desc: "Kirim ringkasan invoice lewat tombol WhatsApp. Kurir antar unit sesuai jam yang disepakati.",
  },
  {
    step: "04",
    icon: Sparkles,
    title: "Colok TV, Langsung Main",
    desc: "Semua kabel sudah lengkap. Status sewa sampai jadwal pengembalian bisa dicek kapan saja di halaman Lacak.",
  },
];

export function WhyMyPS() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Kenapa MyPS
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Alasan Banyak Gamer Sewa di Sini
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Unit terawat, harga jelas dari awal, dan urusan antar-jemput tidak bikin repot.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              className="glass-card flex flex-col items-center p-7 text-center transition hover:border-blue-500/30"
            >
              <div className="relative mb-5 flex h-32 w-32 items-center justify-center rounded-2xl bg-white/95 p-3 shadow-lg">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={112}
                  height={112}
                  className="h-full w-full object-contain"
                />
              </div>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* 4-Step Rental Guide */}
        <div className="glass-card mt-12 p-6 sm:p-8">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Alur Sewa
              </span>
              <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                Cara Pesan di MyPS
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Cukup 4 langkah dari pilih unit sampai main.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-white/10 bg-obsidian-950/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-2xl font-black text-white/10">
                      {item.step}
                    </span>
                  </div>
                  <h4 className="mt-4 text-base font-bold text-white">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
