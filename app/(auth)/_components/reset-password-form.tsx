"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { authClient } from "@/lib/auth-client";
import { PASSWORD_MAX_LENGTH } from "@/lib/auth-constants";
import { PASSWORD_HINT, resetPasswordSchema } from "./schemas";
import PasswordInput from "./password-input";
import SubmitButton from "./submit-button";

type Values = z.infer<typeof resetPasswordSchema>;

function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: Values) {
    setLoading(true);
    setError(null);
    const { error } = await authClient.resetPassword({
      newPassword: values.password,
      token,
    });
    setLoading(false);

    if (error) {
      setError(
        error.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : "This reset link is invalid or has expired."
      );
      return;
    }

    toast.success("Password updated. Sign in with your new password.");
    router.push("/login");
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        {error && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>
              {error}{" "}
              <Link href="/forgot-password" className="underline">
                Request a new link
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New password</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoFocus
                  {...field}
                />
              </FormControl>
              <FormDescription>{PASSWORD_HINT}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm new password</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton loading={loading}>Update password</SubmitButton>
      </form>
    </Form>
  );
}

export default ResetPasswordForm;
