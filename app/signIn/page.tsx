"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { type FormEvent, useState } from "react";

import styles from "../auth.module.css";

export default function SignInPage() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        callbackUrl: "/dashboard",
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        return;
      }

      window.location.href = result?.url ?? "/dashboard";
    } catch {
      setError("No se pudo iniciar sesión.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleProvider(provider: "google" | "github") {
    setError("");
    setIsLoading(true);
    await signIn(provider, { callbackUrl: "/dashboard" });
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>Iniciar sesión</h1>
        <p className={styles.subtitle}>
          Usa tus credenciales o un proveedor OAuth.
        </p>

        <form className={styles.form} onSubmit={handleCredentials}>
          <label className={styles.field}>
            Correo electrónico
            <input
              className={styles.input}
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </label>

          <label className={styles.field}>
            Contraseña
            <input
              className={styles.input}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            className={styles.button}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Ingresando..." : "Ingresar con credenciales"}
          </button>
        </form>

        <div className={styles.separator}>o</div>

        <div className={styles.providers}>
          <button
            className={styles.providerButton}
            type="button"
            onClick={() => handleProvider("google")}
            disabled={isLoading}
          >
            Continuar con Google
          </button>

          <button
            className={styles.providerButton}
            type="button"
            onClick={() => handleProvider("github")}
            disabled={isLoading}
          >
            Continuar con GitHub
          </button>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <p className={styles.footer}>
          ¿No tienes una cuenta?{" "}
          <Link className={styles.link} href="/register">
            Regístrate
          </Link>
        </p>
      </section>
    </main>
  );
}
