export interface ApiClientOptions {
  baseUrl: string;
  tokenKey: string;
  credentials?: RequestCredentials;
}

/** Pull the most useful message out of a Laravel error response. */
export async function errorMessage(response: Response): Promise<string> {
  const text = await response.text();

  try {
    const data = JSON.parse(text);
    const first = data?.errors ? Object.values(data.errors)[0] : null;
    const detail = Array.isArray(first) ? first[0] : first;
    return detail || data?.error || data?.message || `HTTP ${response.status}`;
  } catch {
    return text ? `HTTP ${response.status}: ${text}` : `HTTP ${response.status}`;
  }
}

export class ApiClient {
  constructor(protected readonly options: ApiClientOptions) {}

  protected get baseUrl(): string {
    return this.options.baseUrl;
  }

  protected token(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(this.options.tokenKey);
  }

  protected headers(extra?: Record<string, string>, json = true): Record<string, string> {
    const headers: Record<string, string> = {
      ...(json ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...extra,
    };

    const token = this.token();
    if (token) headers.Authorization = `Bearer ${token}`;

    return headers;
  }

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    let url = `${this.baseUrl}${endpoint}`;
    if (params) {
      const search = new URLSearchParams(params).toString();
      if (search) url += `?${search}`;
    }
    return this.send<T>(url, { method: "GET" });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.send<T>(`${this.baseUrl}${endpoint}`, {
      method: "POST",
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.send<T>(`${this.baseUrl}${endpoint}`, {
      method: "PUT",
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.send<T>(`${this.baseUrl}${endpoint}`, { method: "DELETE" });
  }

  protected async send<T>(
    url: string,
    init: RequestInit,
    extraHeaders?: Record<string, string>,
    json = true,
  ): Promise<T> {
    const response = await fetch(url, {
      ...init,
      headers: this.headers(extraHeaders, json),
      credentials: this.options.credentials,
    });

    if (!response.ok) {
      throw new Error(await errorMessage(response));
    }

    const text = await response.text();
    if (!text) return {} as T;

    try {
      return JSON.parse(text) as T;
    } catch {
      return {} as T;
    }
  }
}
