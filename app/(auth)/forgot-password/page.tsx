import Link from "next/link";
import AuthCard from "../_components/auth-card";
import ForgotPasswordForm from "../_components/forgot-password-form";

export const metadata = { title: "Forgot password" };

function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a reset link."
      footer={
        <p>
          <Link href="/login" className="underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}

export default ForgotPasswordPage;
