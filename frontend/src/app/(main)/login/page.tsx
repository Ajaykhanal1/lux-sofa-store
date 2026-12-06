import { LoginForm } from "./login-form";

export const metadata = {
  title: "Login | Lux Sofa",
};

export default function LoginPage() {
  return (
    <main className="flex-1">
      <LoginForm />
    </main>
  );
}
