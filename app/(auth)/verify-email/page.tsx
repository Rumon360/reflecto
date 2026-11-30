import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AuthCard from "../_components/auth-card";
import ResendVerificationForm from "../_components/resend-verification-form";

export const metadata = { title: "Verify email" };

type Props = { searchParams: { error?: string } };

function VerifyEmailPage({ searchParams }: Props) {
  return (
    <AuthCard
      title="Verify your email"
      footer={
        <p>
          <Link href="/login" className="underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <div className="space-y-4">
        {searchParams.error ? (
          <Alert variant="destructive">
            <AlertDescription>
              This verification link is invalid or has expired. Enter your
              email to get a new one.
            </AlertDescription>
          </Alert>
        ) : (
          <p className="text-sm text-muted-foreground">
            Didn&apos;t get the email? Check your spam folder, or request a new
            link below.
          </p>
        )}
        <ResendVerificationForm />
      </div>
    </AuthCard>
  );
}

export default VerifyEmailPage;
