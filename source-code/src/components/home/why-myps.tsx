import Image from "next/image";
import { CalendarCheck, Gamepad2, Truck, Sparkles } from "lucide-react";

const BENEFITS = [
  {
    image: "/assets/images/isi3.png",
    title: "Pilihan Game Terlengkap",
    description:
      "Tersedia puluhan judul AAA & multiplayer populer seperti EA FC 25, Spider-Man 2, Tekken 8, GTA V, hingga Forza Horizon 5 siap langsung dimainkan.",
  },
  {
    image: "/assets/images/isi2.png",
    title: "Layanan Cepat & Mudah",
    description:
      "Pemesanan online hitungan menit dengan pilihan antar langsung ke rumah atau ambil di store, jadwal fleksibel, serta transparansi harga tanpa biaya tersembunyi.",
  },
  {
    image: "/assets/images/isi1.png",
    title: "Dukungan Pelanggan Responsif",
    description:
      "Setiap unit melewati QC dan sanitasi sebelum dikirim. Tim teknis MyPS siap membantu instalasi maupun kendala selama masa sewa lewat WhatsApp.",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Gamepad2,
    title: "Pilih Konsol & Jadwal",
    desc: "Tentukan seri PlayStation, Xbox, atau Nintendo serta durasi sewa minimal 1 hari.",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Isi Data & Bayar",
    desc: "Pilih antar atau pickup, masukkan promo, lalu selesaikan lewat QRIS, transfer bank, e-wallet, atau COD.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Unit Diantar / Diambil",
    desc: "Konfirmasi otomatis ke WhatsApp admin. Kurir mengantar unit tepat waktu ke lokasimu.",
  },
  {
    step: "04",
    icon: Sparkles,
    title: "Langsung Main & Puas",
    desc: "Colok ke TV, mainkan game favorit bersama teman, dan pantau status pengembalian dari website.",
  },
];

export function WhyMyPS() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Keunggulan Kami
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Mengapa Rental Konsol Game di MyPS?
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Dirancang agar pengalaman bermain game di rumah senyaman punya konsol sendiri.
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
                Alur Pemesanan
              </span>
              <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                4 Langkah Mudah Mulai Bermain
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Estimasi waktu pemesanan kurang dari 2 menit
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
