import { RegisterForm } from "./register-form";

export const metadata = {
  title: "Create Account | Lux Sofa",
};

export default function RegisterPage() {
  return (
    <main className="flex-1">
      <RegisterForm />
    </main>
  );
}
