import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata = {
  title: "Forgot Password | Lux Sofa",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex-1">
      <ForgotPasswordForm />
    </main>
  );
}
