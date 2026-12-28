import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <AuthPage title="Register" question="Already have an account?" link={{ href: "/login", text: "Log in" }}>
      <RegisterForm />
    </AuthPage>
  );
}
