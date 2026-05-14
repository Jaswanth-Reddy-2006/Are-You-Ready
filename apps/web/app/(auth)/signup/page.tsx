import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { SignupForm } from "@/features/auth/components/SignupForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an Account - Are You Ready?",
  description: "Sign up to start your placement preparation journey.",
};

export default function SignupPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the elite tier of engineering students preparing for top product companies."
    >
      <SignupForm />
    </AuthLayout>
  );
}
