"use client";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

function SignOutWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <button
      onClick={() =>
        signOut({
          fetchOptions: {
            onSuccess: () => {
              router.push("/login");
              router.refresh();
            },
          },
        })
      }
    >
      {children}
    </button>
  );
}

export default SignOutWrapper;
