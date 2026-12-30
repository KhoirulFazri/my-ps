import {
  PrismaClient,
  Role,
  ConsolePlatform,
  DiscountType,
  DeliveryMethod,
  PaymentMethod,
  PaymentStatus,
  TransactionStatus,
  GuaranteeType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MyPS Console Rental database...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@myps.id" },
    update: {},
    create: {
      name: "Admin MyPS",
      username: "adminmyps",
      email: "admin@myps.id",
      password: adminPassword,
      role: Role.ADMIN,
      phone: "081234567890",
      address: "Jl. Jenderal Sudirman No. 123, Purwokerto",
      provider: "credentials",
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "gamer@myps.id" },
    update: {},
    create: {
      name: "Bagas Pratama",
      username: "bagasgamer",
      email: "gamer@myps.id",
      password: userPassword,
      role: Role.USER,
      phone: "085712349876",
      address: "Jl. HR Bunyamin No. 45, Purwokerto Utara",
      provider: "credentials",
    },
  });

  const consolesData = [
    {
      slug: "ps5-disc-edition",
      name: "PlayStation 5 Disc Edition",
      platform: ConsolePlatform.PLAYSTATION,
      series: "PS5",
      description:
        "Konsol generasi terbaru dengan SSD ultra-cepat, ray tracing 4K 120Hz, dan 2 kontroler DualSense haptic feedback. Siap langsung main untuk mabar maupun solo story.",
      specs: [
        "2x DualSense Wireless Controller",
        "4K 120Hz HDR Support",
        "825GB Ultra-High Speed SSD",
        "Kabel HDMI 2.1, Power & USB-C",
      ],
      includedGames: [
        "EA Sports FC 25",
        "Marvel's Spider-Man 2",
        "GTA V",
        "eFootball 2025",
        "Mortal Kombat 1",
        "Tekken 8",
      ],
      pricePerDay: 175000,
      stock: 6,
      imageUrl: "/assets/images/bg.png",
      featured: true,
    },
    {
      slug: "ps5-slim-digital",
      name: "PlayStation 5 Slim Digital",
      platform: ConsolePlatform.PLAYSTATION,
      series: "PS5 Slim",
      description:
        "Desain lebih ringkas dengan storage 1TB penuh game digital AAA pilihan. Pilihan favorit untuk rental harian maupun paket akhir pekan.",
      specs: [
        "2x DualSense Wireless Controller",
        "1TB NVMe SSD",
        "PlayStation Plus Extra Active",
        "Kabel HDMI 2.1 & Charging Dock",
      ],
      includedGames: [
        "EA Sports FC 25",
        "God of War Ragnarök",
        "Ghost of Tsushima",
        "NBA 2K25",
        "It Takes Two",
      ],
      pricePerDay: 155000,
      stock: 5,
      imageUrl: "/assets/images/bg.png",
      featured: true,
    },
    {
      slug: "ps4-pro-1tb",
      name: "PlayStation 4 Pro 1TB",
      platform: ConsolePlatform.PLAYSTATION,
      series: "PS4 Pro",
      description:
        "Performa stabil 4K upscaled dengan koleksi puluhan game populer untuk tongkrongan. Hemat, lengkap, dan bebas ribet.",
      specs: [
        "2x DualShock 4 Original",
        "1TB Storage Full Game",
        "Output 4K HDR",
        "Kabel HDMI & Power Lengkap",
      ],
      includedGames: [
        "PES 2021 Update 2025",
        "FIFA 24",
        "GTA V",
        "Naruto Storm 4",
        "CTR Nitro-Fueled",
        "Red Dead Redemption 2",
      ],
      pricePerDay: 95000,
      stock: 8,
      imageUrl: "/assets/images/bg.png",
      featured: true,
    },
    {
      slug: "ps4-slim-500gb",
      name: "PlayStation 4 Slim",
      platform: ConsolePlatform.PLAYSTATION,
      series: "PS4 Slim",
      description:
        "Opsi paling ekonomis untuk seru-seruan di kosan atau rumah bersama teman. Suara kipas senyap dan hemat listrik.",
      specs: [
        "2x DualShock 4 Wireless",
        "500GB Storage",
        "Full HD 1080p HDR",
        "Kabel HDMI & Power",
      ],
      includedGames: [
        "eFootball / PES",
        "FIFA 24",
        "GTA V",
        "Mortal Kombat 11",
        "Overcooked 2",
      ],
      pricePerDay: 75000,
      stock: 10,
      imageUrl: "/assets/images/bg.png",
      featured: false,
    },
    {
      slug: "xbox-series-x",
      name: "Xbox Series X + Game Pass Ultimate",
      platform: ConsolePlatform.XBOX,
      series: "Xbox Series X",
      description:
        "Konsol terkuat dari Xbox lengkap dengan Xbox Game Pass Ultimate. Nikmati ratusan judul game instan termasuk Forza Horizon 5 & Halo Infinite.",
      specs: [
        "2x Xbox Wireless Controller",
        "1TB Custom NVMe SSD",
        "4K 120fps & Dolby Atmos",
        "Aktif Game Pass Ultimate",
      ],
      includedGames: [
        "Forza Horizon 5",
        "EA FC 25",
        "Halo Infinite",
        "Call of Duty BO6",
        "Minecraft",
      ],
      pricePerDay: 165000,
      stock: 4,
      imageUrl: "/assets/images/bg.png",
      featured: true,
    },
    {
      slug: "xbox-series-s",
      name: "Xbox Series S Compact",
      platform: ConsolePlatform.XBOX,
      series: "Xbox Series S",
      description:
        "Next-gen kompak yang mudah dibawa ke mana saja dengan katalog Game Pass melimpah.",
      specs: [
        "2x Xbox Wireless Controller",
        "512GB NVMe SSD",
        "1440p up to 120fps",
        "Aktif Game Pass Ultimate",
      ],
      includedGames: [
        "Forza Horizon 5",
        "It Takes Two",
        "FIFA 24",
        "Rocket League",
        "Stardew Valley",
      ],
      pricePerDay: 115000,
      stock: 5,
      imageUrl: "/assets/images/bg.png",
      featured: false,
    },
    {
      slug: "nintendo-switch-oled",
      name: "Nintendo Switch OLED Party Pack",
      platform: ConsolePlatform.NINTENDO,
      series: "Switch OLED",
      description:
        "Cocok untuk kumpul keluarga atau nongkrong! Layar OLED tajam, bisa handheld maupun colok TV lengkap dengan 4 Joy-Con.",
      specs: [
        "Layar OLED 7-inch Vivid",
        "4x Joy-Con + Dock TV",
        "Travel Case + HDMI",
        "Baterai Awet hingga 9 Jam",
      ],
      includedGames: [
        "Mario Kart 8 Deluxe",
        "Super Smash Bros Ultimate",
        "Nintendo Switch Sports",
        "Super Mario Bros Wonder",
        "Overcooked All You Can Eat",
      ],
      pricePerDay: 110000,
      stock: 4,
      imageUrl: "/assets/images/bg.png",
      featured: false,
    },
    {
      slug: "paket-tv-43-ps5",
      name: "Paket Mabar PS5 + Smart TV 43\" 4K",
      platform: ConsolePlatform.ACCESSORY,
      series: "Bundle TV",
      description:
        "Paket lengkap anti ribet untuk acara ulang tahun, gathering, atau turnamen mini. Sudah termasuk PS5, 4 stik DualSense, dan Smart TV 43 inch 4K.",
      specs: [
        "1x PS5 + 4x DualSense Controller",
        "1x Smart TV 43\" 4K + Standing Bracket",
        "Free Instalasi di Lokasi",
        "Kabel Roll & HDMI 2.1",
      ],
      includedGames: [
        "EA Sports FC 25",
        "Tekken 8",
        "eFootball 2025",
        "NBA 2K25",
        "Mortal Kombat 1",
      ],
      pricePerDay: 295000,
      stock: 2,
      imageUrl: "/assets/images/bg.png",
      featured: true,
    },
  ];

  const seededConsoles = [];
  for (const item of consolesData) {
    const consoleRecord = await prisma.console.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        platform: item.platform,
        series: item.series,
        description: item.description,
        specs: item.specs,
        includedGames: item.includedGames,
        pricePerDay: item.pricePerDay,
        featured: item.featured,
      },
      create: item,
    });
    seededConsoles.push(consoleRecord);
  }

  const promosData = [
    {
      code: "MYPS10",
      description: "Diskon 10% untuk semua rental konsol (maks. Rp 50.000)",
      discountType: DiscountType.PERCENT,
      discountValue: 10,
      minOrder: 100000,
      maxDiscount: 50000,
      usageLimit: 200,
      isActive: true,
    },
    {
      code: "WEEKEND25K",
      description: "Potongan langsung Rp 25.000 minimal sewa Rp 150.000",
      discountType: DiscountType.FIXED,
      discountValue: 25000,
      minOrder: 150000,
      maxDiscount: 25000,
      usageLimit: 100,
      isActive: true,
    },
    {
      code: "NEWGAMER",
      description: "Diskon spesial pengguna baru 15% (maks. Rp 40.000)",
      discountType: DiscountType.PERCENT,
      discountValue: 15,
      minOrder: 75000,
      maxDiscount: 40000,
      usageLimit: 300,
      isActive: true,
    },
  ];

  for (const promo of promosData) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: {},
      create: promo,
    });
  }

  // Seed sample transactions for rich dashboard & history demo
  const ps5 = seededConsoles[0];
  const ps4Pro = seededConsoles[2];
  const xboxX = seededConsoles[4];

  const existingTx = await prisma.transaction.count();
  if (existingTx === 0 && ps5 && ps4Pro && xboxX) {
    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    const tx1 = await prisma.transaction.create({
      data: {
        bookingCode: "MYPS-20261228-A1B2",
        userId: demoUser.id,
        consoleId: ps5.id,
        customerName: demoUser.name,
        customerPhone: demoUser.phone ?? "085712349876",
        customerAddress: demoUser.address ?? "Purwokerto",
        deliveryMethod: DeliveryMethod.DELIVERY,
        guaranteeType: GuaranteeType.KTP,
        quantity: 1,
        startDate: new Date(now.getTime() - 4 * dayMs),
        endDate: new Date(now.getTime() - 2 * dayMs),
        durationDays: 2,
        pricePerDay: ps5.pricePerDay,
        subtotal: ps5.pricePerDay * 2,
        discountAmount: 35000,
        deliveryFee: 15000,
        adminFee: 3500,
        totalPrice: ps5.pricePerDay * 2 - 35000 + 15000 + 3500,
        paymentMethod: PaymentMethod.QRIS,
        paymentChannel: "QRIS",
        paymentStatus: PaymentStatus.PAID,
        status: TransactionStatus.COMPLETED,
        notes: "Tolong install EA FC 25 terbaru ya min",
      },
    });

    await prisma.transaction.create({
      data: {
        bookingCode: "MYPS-20261230-C3D4",
        userId: demoUser.id,
        consoleId: xboxX.id,
        customerName: demoUser.name,
        customerPhone: demoUser.phone ?? "085712349876",
        customerAddress: demoUser.address ?? "Purwokerto",
        deliveryMethod: DeliveryMethod.PICKUP,
        guaranteeType: GuaranteeType.KTM,
        quantity: 1,
        startDate: now,
        endDate: new Date(now.getTime() + 2 * dayMs),
        durationDays: 2,
        pricePerDay: xboxX.pricePerDay,
        subtotal: xboxX.pricePerDay * 2,
        discountAmount: 0,
        deliveryFee: 0,
        adminFee: 3300,
        totalPrice: xboxX.pricePerDay * 2 + 3300,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        paymentChannel: "BCA",
        paymentStatus: PaymentStatus.PAID,
        status: TransactionStatus.ACTIVE,
        notes: "Ambil jam 14.00 di store",
      },
    });

    await prisma.transaction.create({
      data: {
        bookingCode: "MYPS-20261230-E5F6",
        consoleId: ps4Pro.id,
        customerName: "Slamet Raharjo",
        customerPhone: "082134567891",
        customerAddress: "Jl. Overste Isdiman No. 18, Purwokerto",
        deliveryMethod: DeliveryMethod.DELIVERY,
        guaranteeType: GuaranteeType.KTP,
        quantity: 2,
        startDate: new Date(now.getTime() + dayMs),
        endDate: new Date(now.getTime() + 3 * dayMs),
        durationDays: 2,
        pricePerDay: ps4Pro.pricePerDay,
        subtotal: ps4Pro.pricePerDay * 2 * 2,
        discountAmount: 0,
        deliveryFee: 15000,
        adminFee: 3800,
        totalPrice: ps4Pro.pricePerDay * 2 * 2 + 15000 + 3800,
        paymentMethod: PaymentMethod.EWALLET,
        paymentChannel: "GoPay",
        paymentStatus: PaymentStatus.UNPAID,
        status: TransactionStatus.PENDING,
        notes: "Untuk turnamen mini di kosan",
      },
    });

    await prisma.review.createMany({
      data: [
        {
          userId: demoUser.id,
          consoleId: ps5.id,
          transactionId: tx1.id,
          authorName: "Bagas Pratama",
          rating: 5,
          comment:
            "PS5 mulus banget, 2 stik DualSense responsif semua, game EA FC 25 & Spider-Man 2 sudah ready. Kurir antar tepat waktu dan ramah!",
        },
        {
          consoleId: ps4Pro.id,
          authorName: "Slamet Raharjo",
          rating: 5,
          comment:
            "Proses pemesanan cepat, invoice jelas, konfirmasi WhatsApp langsung dibalas admin. Solusi terbaik buat mabar bareng teman!",
        },
        {
          consoleId: xboxX.id,
          authorName: "Raka Mahendra",
          rating: 5,
          comment:
            "Xbox Series X + Game Pass Ultimate mantap parah! Harga bersahabat, unit bersih dan semua kabel lengkap.",
        },
        {
          consoleId: ps5.id,
          authorName: "Dina Kusuma",
          rating: 4,
          comment:
            "Praktis dan hemat buat acara keluarga. Unit sampai sesuai jadwal, cara pakai juga dijelasin sama kurirnya.",
        },
        {
          consoleId: seededConsoles[6]?.id ?? ps5.id,
          authorName: "Fajar Nugroho",
          rating: 5,
          comment:
            "Switch OLED Party Pack bikin kumpul teman makin seru. Mario Kart 8 lancar jaya, pasti sewa lagi di MyPS!",
        },
      ],
    });
  }

  console.log(`Seed complete! Admin: ${admin.email} / admin123 | User: ${demoUser.email} / user1234`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
