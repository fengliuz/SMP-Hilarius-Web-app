"use client";

import { useActionState } from "react";
import { KeyRound, LoaderCircle, LogIn, ShieldCheck } from "lucide-react";
import { loginAdmin, type LoginState } from "@/app/admin/actions";

const initialState: LoginState = { error: null };

export default function AdminLoginForm({ redirectTo = "/admin" }: { redirectTo?: string }) {
  const [state, formAction, pending] = useActionState(loginAdmin, initialState);

  return (
    <form
      action={formAction}
      className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#EADFA8] bg-[#FFFDF7] p-6 shadow-[0_14px_32px_-16px_rgba(29,78,216,0.25)] sm:p-8"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-1.5">
        <div className="w-2/3 bg-[#1D4ED8]" />
        <div className="w-1/3 bg-[#FACC15]" />
      </div>

      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border-b-2 border-[#12348C] bg-[#1D4ED8]">
          <ShieldCheck className="h-5 w-5 text-[#FACC15]" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold text-[#1E293B]">Masuk Admin Lab</h2>
          <p className="text-xs font-medium text-slate-600">Khusus guru &amp; pengelola laboratorium.</p>
        </div>
      </div>

      <input type="hidden" name="redirectTo" value={redirectTo} />

      <label htmlFor="admin-password" className="text-sm font-extrabold text-[#1E293B]">
        Kata Sandi
      </label>
      <div className="relative mt-2">
        <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "admin-login-error" : undefined}
          className="w-full rounded-xl border border-[#EADFA8] bg-[#FCFBF0] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1E293B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
        />
      </div>

      {state.error && (
        <p id="admin-login-error" role="alert" className="mt-2 text-xs font-bold text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-3d-blue mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#FFFDF7] disabled:opacity-60"
      >
        {pending ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-[#FACC15]" />
        ) : (
          <LogIn className="h-4 w-4 text-[#FACC15]" />
        )}
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
