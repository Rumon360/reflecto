"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { authClient } from "@/lib/auth-client";
import { absoluteUrl, emailOnlySchema } from "./schemas";
import SubmitButton from "./submit-button";

type Values = z.infer<typeof emailOnlySchema>;

function ResendVerificationForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(emailOnlySchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  async function onSubmit(values: Values) {
    setLoading(true);
    setError(null);
    const { error } = await authClient.sendVerificationEmail({
      email: values.email,
      callbackURL: absoluteUrl("/verify-email"),
    });
    setLoading(false);
    if (error?.status === 429) {
      setError("Too many requests. Please wait a few minutes and try again.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <Alert aria-live="polite">
        <AlertDescription>
          If that email belongs to an unverified account, a new link is on its
          way.
        </AlertDescription>
      </Alert>
    );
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
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoFocus
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton loading={loading}>Send new link</SubmitButton>
      </form>
    </Form>
  );
}

export default ResendVerificationForm;
