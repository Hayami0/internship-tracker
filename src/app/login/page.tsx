import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthPage
      title="Log in"
      question="Have an invite code?"
      link={{ href: "/register", text: "Register" }}
    >
      <LoginForm />
    </AuthPage>
  );
}
