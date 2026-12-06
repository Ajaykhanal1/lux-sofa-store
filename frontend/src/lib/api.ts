import { getApiUrl } from "@/lib/env";
import { ApiClient } from "@/lib/api-client";

export const api = new ApiClient({
  baseUrl: `${getApiUrl()}/api`,
  tokenKey: "auth_token",
  credentials: "include",
});
