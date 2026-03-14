import Image from "next/image";
import { redirect } from "next/navigation";
import { AuthPortal } from "@/components/auth-portal";
import { getCurrentUser } from "@/lib/classly-auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) {
    redirect(`/workspace/${user.role}`);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_top,_rgba(232,147,40,0.18),_transparent_34%),linear-gradient(180deg,#fffaf4_0%,#f7efe4_100%)] px-4 py-6 text-slate-900">
      <div className="absolute left-[-8%] top-[-10%] h-72 w-72 rounded-full bg-[rgba(232,147,40,0.12)] blur-3xl" />
      <div className="absolute bottom-[-12%] right-[-6%] h-80 w-80 rounded-full bg-[rgba(245,210,161,0.35)] blur-3xl" />
      <div className="w-full max-w-[560px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex items-center gap-4">
            <Image
              src="/classly-logo.svg"
              alt="Classly logo"
              width={48}
              height={48}
              priority
            />
            <h1 className="text-4xl font-semibold text-slate-950">Classly</h1>
          </div>
        </div>

        <AuthPortal />
      </div>
    </main>
  );
}
