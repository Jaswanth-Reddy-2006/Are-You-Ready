import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login - Are You Ready?",
  description: "Log in to access your placement dashboard.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue your placement preparation journey."
    >
      <LoginForm />
    </AuthLayout>
  );
}
