"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        if (authError.message.toLowerCase().includes("invalid login")) {
          throw new Error("Correo o contraseña incorrectos. Comprueba tu usuario en Supabase → Authentication → Users.");
        }
        if (authError.message.toLowerCase().includes("email not confirmed")) {
          throw new Error("Confirma el correo de este usuario en Supabase Auth antes de iniciar sesión.");
        }
        throw new Error("Supabase Auth ha rechazado el inicio de sesión: " + authError.message);
      }

      // Sign-in succeeded. Validate administrator permissions on the server,
      // never on the basis of browser-side session data alone.
      let check: Response;
      try {
        check = await fetch("/api/local-admin", {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
        });
      } catch {
        throw new Error("La sesión se inició, pero no se pudo consultar la API del administrador.");
      }

      if (check.status === 403) {
        await supabase.auth.signOut();
        throw new Error(
          "Inicio de sesión correcto, pero acceso denegado (403). Comprueba que ADMIN_USER_ID en Vercel Production coincide con el UID de Authentication → Users y vuelve a desplegar."
        );
      }
      if (!check.ok) {
        throw new Error(`Inicio de sesión correcto, pero la API del administrador devuelve HTTP ${check.status}.`);
      }

      router.replace("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error inesperado durante el inicio de sesión.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#123b2b] p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-[#fff8e8] p-7 text-[#173b2b] shadow-xl">
        <h1 className="font-serif text-2xl font-bold">Administrar calendario 🎄</h1>
        <p className="text-sm">Acceso privado mediante Supabase Auth.</p>
        <label className="block text-sm font-medium">Correo electrónico
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border p-3" />
        </label>
        <label className="block text-sm font-medium">Contraseña
          <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border p-3" />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-[#922e35] p-3 font-semibold text-white disabled:opacity-60">
          {busy ? "Entrando..." : "Entrar"}
        </button>
        <a href="/" className="block text-center text-sm underline">Volver al calendario</a>
      </form>
    </main>
  );
}
