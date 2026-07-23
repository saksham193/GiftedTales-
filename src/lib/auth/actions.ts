"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { sanitizeReturnPath } from "@/lib/auth/redirects";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

const idleState: AuthActionState = { status: "idle" };

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(320, "Email address is too long.");

const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(256, "Password is too long.");

const signUpSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    displayName: z.string().trim().max(80).optional(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords must match.",
    path: ["confirmPassword"],
  });

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

const resetRequestSchema = z.object({
  email: emailSchema,
});

const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords must match.",
    path: ["confirmPassword"],
  });

function readString(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function validationError(error: z.ZodError) {
  return {
    status: "error" as const,
    message: error.issues[0]?.message ?? "Please check the form and try again.",
  };
}

async function getRequestOrigin() {
  const headerStore = await headers();
  const origin = headerStore.get("origin");

  if (origin) {
    return origin;
  }

  const host = headerStore.get("host");

  if (!host) {
    return "http://localhost:3000";
  }

  const proto = headerStore.get("x-forwarded-proto") ?? "http";

  return `${proto}://${host}`;
}

function callbackUrl(origin: string, next: string) {
  const url = new URL("/auth/callback", origin);
  url.searchParams.set("next", sanitizeReturnPath(next));

  return url.toString();
}

export async function signUpAction(
  _previousState: AuthActionState = idleState,
  formData: FormData,
): Promise<AuthActionState> {
  void _previousState;

  const parsed = signUpSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
    displayName: readString(formData, "displayName") || undefined,
  });

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: callbackUrl(origin, "/admin"),
      data: parsed.data.displayName
        ? { display_name: parsed.data.displayName }
        : undefined,
    },
  });

  if (error) {
    return {
      status: "error",
      message: "We could not create that account. Please check the details and try again.",
    };
  }

  if (data.session) {
    redirect("/admin");
  }

  return {
    status: "success",
    message:
      "Check your email to confirm your account, then return here to sign in.",
  };
}

export async function signInAction(
  _previousState: AuthActionState = idleState,
  formData: FormData,
): Promise<AuthActionState> {
  void _previousState;

  const parsed = signInSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    next: readString(formData, "next") || undefined,
  });

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: "The email or password did not match. Please try again.",
    };
  }

  redirect(sanitizeReturnPath(parsed.data.next));
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  redirect("/login");
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState = idleState,
  formData: FormData,
): Promise<AuthActionState> {
  void _previousState;

  const parsed = resetRequestSchema.safeParse({
    email: readString(formData, "email"),
  });

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: callbackUrl(origin, "/reset-password"),
  });

  return {
    status: "success",
    message: "If an account exists for this email, a reset link has been sent.",
  };
}

export async function updatePasswordAction(
  _previousState: AuthActionState = idleState,
  formData: FormData,
): Promise<AuthActionState> {
  void _previousState;

  const parsed = updatePasswordSchema.safeParse({
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "This reset link is invalid or expired. Request a new password reset link.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: "We could not update the password. Request a new reset link and try again.",
    };
  }

  redirect("/admin");
}
