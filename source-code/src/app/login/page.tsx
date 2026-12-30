import type { Metadata } from "next";
import { isGoogleOAuthEnabled } from "@/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun MyPS Console Rental untuk memesan konsol dan melihat riwayat sewa.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-14">
        <LoginForm
          googleEnabled={isGoogleOAuthEnabled}
          callbackUrl={params.callbackUrl}
        />
      </main>
      <Footer />
    </>
  );
}
