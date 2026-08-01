"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Loader2, Mail, Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  type AuthActionState,
  requestPasswordResetAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
} from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

const initialState: AuthActionState = { status: "idle" };

type AuthMode = "login" | "signup" | "forgot-password" | "reset-password";

interface AuthFormProps {
  mode: AuthMode;
  nextPath?: string;
  recoveryReady?: boolean;
  initialMessage?: string;
}

const copy = {
  login: {
    title: "Welcome Back",
    subtitle: "Sign in to continue shaping private Gifted Tales.",
    submit: "Sign in",
  },
  signup: {
    title: "Create Your Account",
    subtitle: "Start a creator account for beautiful private gifts.",
    submit: "Create account",
  },
  "forgot-password": {
    title: "Reset Your Password",
    subtitle: "We will send a recovery link if the account exists.",
    submit: "Send reset link",
  },
  "reset-password": {
    title: "Choose A New Password",
    subtitle: "Set a fresh password for your creator account.",
    submit: "Update password",
  },
} satisfies Record<AuthMode, { title: string; subtitle: string; submit: string }>;

function SubmitButton({ children }: { children: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ffe7a3] px-6 text-sm font-black text-[#25100d] shadow-[0_0_34px_rgba(255,210,104,0.24)] outline-none transition hover:bg-white focus-visible:ring-4 focus-visible:ring-[#ff4f91]/45 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function Field({
  label,
  name,
  type,
  autoComplete,
  placeholder,
  required = true,
}: {
  label: string;
  name: string;
  type: string;
  autoComplete: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-[#ffe7a3]">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        className="min-h-12 rounded-2xl border border-white/14 bg-white/[0.07] px-4 text-base text-white outline-none transition placeholder:text-[#9f8aa8] focus:border-[#ff7bb2] focus:ring-4 focus:ring-[#ff4f91]/20"
      />
    </label>
  );
}

function StatusMessage({ state }: { state: AuthActionState }) {
  if (!state.message) {
    return null;
  }

  return (
    <p
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm font-semibold leading-relaxed",
        state.status === "success"
          ? "border-[#ffe7a3]/30 bg-[#ffe7a3]/10 text-[#ffe7a3]"
          : "border-[#ff7bb2]/30 bg-[#ff4f91]/10 text-[#ffc3dd]",
      )}
    >
      {state.message}
    </p>
  );
}

export function AuthForm({
  mode,
  nextPath = "/admin",
  recoveryReady = true,
  initialMessage,
}: AuthFormProps) {
  const action =
    mode === "login"
      ? signInAction
      : mode === "signup"
        ? signUpAction
        : mode === "forgot-password"
          ? requestPasswordResetAction
          : updatePasswordAction;
  const [state, formAction] = useActionState(action, initialState);
  const details = copy[mode];

  return (
    <section className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/12 bg-[#170d20]/82 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:p-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 text-sm font-bold text-[#d9c8e9] outline-none transition hover:text-white focus-visible:ring-4 focus-visible:ring-[#ff4f91]/35"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Home
      </Link>

      <div className="mb-7 grid gap-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#ffe7a3]/20 bg-[#ffe7a3]/10 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#ffe7a3]">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Gifted Tales
        </div>
        <h1 className="font-serif text-4xl leading-none text-white sm:text-5xl">
          {details.title}
        </h1>
        <p className="text-sm leading-6 text-[#d9c8e9]">{details.subtitle}</p>
      </div>

      {!recoveryReady && mode === "reset-password" ? (
        <div className="grid gap-4">
          <StatusMessage
            state={{
              status: "error",
              message:
                "This reset session is missing or expired. Request a new link to continue.",
            }}
          />
          <Link
            href="/forgot-password"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#ffe7a3]/35 px-5 text-sm font-black text-[#ffe7a3] outline-none transition hover:bg-[#ffe7a3]/10 focus-visible:ring-4 focus-visible:ring-[#ff4f91]/35"
          >
            <Mail className="size-4" aria-hidden="true" />
            Request a new link
          </Link>
        </div>
      ) : (
        <form action={formAction} className="grid gap-5">
          <StatusMessage
            state={
              state.message
                ? state
                : initialMessage
                  ? { status: "error", message: initialMessage }
                  : state
            }
          />

          {mode === "signup" ? (
            <Field
              label="Display name"
              name="displayName"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              required={false}
            />
          ) : null}

          {mode !== "reset-password" ? (
            <Field
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          ) : null}

          {mode === "login" ? (
            <>
              <Field
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
              />
              <input type="hidden" name="next" value={nextPath} />
            </>
          ) : null}

          {mode === "signup" || mode === "reset-password" ? (
            <>
              <Field
                label="New password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
              />
              <Field
                label="Confirm password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
              />
            </>
          ) : null}

          <SubmitButton>{details.submit}</SubmitButton>
        </form>
      )}

      <nav className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm font-bold text-[#bca9c9]">
        {mode !== "login" ? (
          <Link href="/login" className="hover:text-white">
            Login
          </Link>
        ) : null}
        {mode !== "signup" ? (
          <Link href="/signup" className="hover:text-white">
            Create account
          </Link>
        ) : null}
        {mode !== "forgot-password" ? (
          <Link href="/forgot-password" className="hover:text-white">
            Forgot password
          </Link>
        ) : null}
      </nav>
    </section>
  );
}
