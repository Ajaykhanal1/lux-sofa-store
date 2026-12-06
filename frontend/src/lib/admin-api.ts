import { getApiUrl } from "@/lib/env";
import { ApiClient, errorMessage } from "@/lib/api-client";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "super_admin" | "staff";
}

export interface AdminAuthResponse {
  token: string;
  user: AdminUser;
}

export class AdminApiClient extends ApiClient {
  constructor() {
    super({ baseUrl: `${getApiUrl()}/api`, tokenKey: "admin_token" });
  }

  async login(email: string, password: string): Promise<AdminAuthResponse> {
    const response = await fetch(`${this.baseUrl}/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error(await errorMessage(response));
    }

    const data = (await response.json()) as AdminAuthResponse;

    if (typeof document !== "undefined" && data.token) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `admin_token=${encodeURIComponent(data.token)}; Path=/; SameSite=Strict; Max-Age=86400${secure}`;
    }

    return data;
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = this.token();
    if (token) headers.Authorization = `Bearer ${token}`;

    return this.send<T>(
      `${this.baseUrl}${endpoint}`,
      { method: "POST", body: formData },
      headers,
      false,
    );
  }

  isAuthenticated(): boolean {
    return !!this.token();
  }

  logout(): void {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    if (typeof document !== "undefined") {
      document.cookie = "admin_token=; Path=/; Max-Age=0; SameSite=Strict";
    }
  }

  getUser(): AdminUser | null {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("admin_user");
    return user ? JSON.parse(user) : null;
  }
}

export const adminApi = new AdminApiClient();
