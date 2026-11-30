import Link from "next/link";
import AuthCard from "../_components/auth-card";
import SignUpForm from "../_components/sign-up-form";

export const metadata = { title: "Create account" };

function SignUpPage() {
  return (
    <AuthCard
      title="Create your account"
      description="We'll email you a link to verify your address."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Sign in
          </Link>
        </p>
      }
    >
      <SignUpForm />
    </AuthCard>
  );
}

export default SignUpPage;
