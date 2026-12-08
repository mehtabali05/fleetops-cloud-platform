import ax, { AxiosError } from "axios";

export const environment = import.meta.env.VITE_NODE_ENV;
export interface WithMessage {
  message: string;
  error?: string;
}
export type ErrorWithMessage = AxiosError<WithMessage>;

const sanitizeDomain = (domain: string) =>
  domain?.charAt(domain.length - 1) === "/"
    ? domain.slice(0, -1) + "/api"
    : domain + "/api";

export const backendDomain: Record<"production" | "development", string> = {
  production: import.meta.env.VITE_BACKEND_URL,
  development: import.meta.env.VITE_BACKEND_URL,
};

const domain = backendDomain.development || "http://localhost:3000";
export const url = sanitizeDomain(domain);

export const axios = ax.create({
  baseURL: url,
  withCredentials: true,
});

// Response interceptor for global error handling and toasts
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<WithMessage>) => {
    let errorMessage = "An unexpected error occurred";

    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      errorMessage = error.response.data?.message || error.response.data?.error || errorMessage;

      // Special handling for specific status codes if needed
      if (error.response.status === 401) {
        // Redirection handled by auth logic usually, but we can notify
        errorMessage = "Session expired. Please login again.";
      } else if (error.response.status === 429) {
        errorMessage = "Too many requests. Please slow down.";
      }
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = "No response from server. Please check your connection.";
    }

    return Promise.reject(error);
  }
);
