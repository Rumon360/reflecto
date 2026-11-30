import Link from "next/link";
import AuthCard from "../_components/auth-card";
import SignInForm from "../_components/sign-in-form";

export const metadata = { title: "Sign in" };

function LoginPage() {
  return (
    <AuthCard
      title="Sign in"
      description="Welcome back. Sign in with your email and password."
      footer={
        <>
          <p>
            New to Reflecto?{" "}
            <Link href="/sign-up" className="underline">
              Create an account
            </Link>
          </p>
          <p>
            <Link href="/" className="underline">
              Go back
            </Link>
          </p>
        </>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}

export default LoginPage;
