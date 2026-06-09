import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/LogoutButton";
import ProfilePhotoUploader from "@/components/ProfilePhotoUploader";
import { authOptions } from "@/lib/auth-options";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/signIn");
  }

  const userName = session.user?.name ?? "Usuario";
  const userEmail = session.user?.email ?? "Correo no disponible";
  const initial = userName.charAt(0).toUpperCase();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">
              
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Perfil de usuario
            </h1>
          </div>

          <LogoutButton />
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-blue-600 to-indigo-600" />

          <div className="px-6 pb-8 sm:px-8">
            <ProfilePhotoUploader
              userEmail={userEmail}
              userInitial={initial}
            />

            <div className="space-y-6">
              <div>
                <p className="text-sm font-medium text-slate-500">Nombre</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {userName}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <p className="text-sm font-medium text-slate-500">
                  Correo electrónico
                </p>
                <p className="mt-1 break-all text-xl font-semibold text-slate-900">
                  {userEmail}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 sm:px-8">
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              Volver al Dashboard
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
