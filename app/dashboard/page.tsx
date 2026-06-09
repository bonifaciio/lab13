import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/LogoutButton";
import { authOptions } from "@/lib/auth-options";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/signIn");
  }

  const userName = session.user?.name ?? "Usuario";
  const userEmail = session.user?.email ?? "Correo no disponible";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Tecsup
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Dashboard
            </h1>
          </div>

          <LogoutButton />
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-white sm:px-8">
            <p className="text-sm font-medium text-blue-100">
              Sesión iniciada correctamente
            </p>
            <h2 className="mt-2 text-2xl font-bold">
              Bienvenido, {userName}
            </h2>
            <p className="mt-2 max-w-2xl text-blue-100">
              Tu autenticación con NextAuth.js se encuentra activa.
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-2">
            <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-500">
                Nombre del usuario
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {userName}
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-500">
                Correo electrónico
              </p>
              <p className="mt-2 break-all text-lg font-semibold text-slate-900">
                {userEmail}
              </p>
            </article>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-sm text-slate-500">
              Acceso protegido mediante una sesión autenticada.
            </p>
            <Link
              href="/profile"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              Ver perfil
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
