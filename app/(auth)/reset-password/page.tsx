import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AuthCard from "../_components/auth-card";
import ResetPasswordForm from "../_components/reset-password-form";

export const metadata = { title: "Reset password" };

type Props = { searchParams: { token?: string; error?: string } };

function ResetPasswordPage({ searchParams }: Props) {
  const { token, error } = searchParams;
  const invalid = !!error || !token;

  return (
    <AuthCard
      title="Choose a new password"
      footer={
        <p>
          <Link href="/login" className="underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      {invalid ? (
        <Alert variant="destructive">
          <AlertDescription>
            This reset link is invalid or has expired.{" "}
            <Link href="/forgot-password" className="underline">
              Request a new one
            </Link>
            .
          </AlertDescription>
        </Alert>
      ) : (
        <ResetPasswordForm token={token} />
      )}
    </AuthCard>
  );
}

export default ResetPasswordPage;
