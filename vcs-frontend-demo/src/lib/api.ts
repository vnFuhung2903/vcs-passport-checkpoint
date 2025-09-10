import axios from "axios";

// API Base URLs - Using Vite environment variables
export const API_URLS = {
  auth: import.meta.env.AUTH_API_URL || "http://auth.localhost",
  container: import.meta.env.CONTAINER_API_URL || "http://container.localhost",
  user: import.meta.env.USER_API_URL || "http://user.localhost",
  report: import.meta.env.REPORT_API_URL || "http://report.localhost",
};

// Create axios instances for each service
export const authAPI = axios.create({
  baseURL: API_URLS.auth,
  headers: {
    "Content-Type": "application/json",
  },
});

export const containerAPI = axios.create({
  baseURL: API_URLS.container,
  headers: {
    "Content-Type": "application/json",
  },
});

export const userAPI = axios.create({
  baseURL: API_URLS.user,
  headers: {
    "Content-Type": "application/json",
  },
});

export const reportAPI = axios.create({
  baseURL: API_URLS.report,
  headers: {
    "Content-Type": "application/json",
  },
});

// Token management
let authToken: string | null = null;

export const setAuthToken = (token: string) => {
  authToken = token;
  const authHeader = `Bearer ${token}`;

  // Set token for all API instances
  authAPI.defaults.headers.common["Authorization"] = authHeader;
  containerAPI.defaults.headers.common["Authorization"] = authHeader;
  userAPI.defaults.headers.common["Authorization"] = authHeader;
  reportAPI.defaults.headers.common["Authorization"] = authHeader;

  // Store in localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("authToken", token);
  }
};

export const setRefreshToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("refreshToken", token);
  }
};

export const getRefreshToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("refreshToken");
  }
  return null;
};

export const getAuthToken = () => {
  if (!authToken && typeof window !== "undefined") {
    authToken = localStorage.getItem("authToken");
    if (authToken) {
      setAuthToken(authToken);
    }
  }
  return authToken;
};

export const clearAuthToken = () => {
  authToken = null;

  // Remove from all API instances
  delete authAPI.defaults.headers.common["Authorization"];
  delete containerAPI.defaults.headers.common["Authorization"];
  delete userAPI.defaults.headers.common["Authorization"];
  delete reportAPI.defaults.headers.common["Authorization"];

  // Remove from localStorage
  if (typeof window !== "undefined") {
    localStorage.removeItem("authToken");
    localStorage.removeItem("refreshToken");
  }
};

// Auto-load token on app start
if (typeof window !== "undefined") {
  const storedToken = localStorage.getItem("authToken");
  if (storedToken) {
    setAuthToken(storedToken);
  }
}

// Request interceptor to ensure token is always included
const addRequestInterceptor = (apiInstance: any) => {
  apiInstance.interceptors.request.use(
    (config: any) => {
      const token = getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: any) => Promise.reject(error)
  );
};

const addResponseInterceptor = (apiInstance: any) => {
  apiInstance.interceptors.response.use(
    (response: any) => response,
    async (error: any) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const refreshToken = getRefreshToken();
          if (refreshToken) {
            const refreshResponse = await authAPI.post('/auth/refresh', { 
              refresh_token: refreshToken 
            });

            if (refreshResponse.data.success && refreshResponse.data.data?.access_token) {
              setAuthToken(refreshResponse.data.data.access_token);
              
              if (refreshResponse.data.data.refresh_token) {
                setRefreshToken(refreshResponse.data.data.refresh_token);
              }

              originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.data.access_token}`;
              return apiInstance(originalRequest);
            }
          }
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          clearAuthToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
      }

      return Promise.reject(error);
    }
  );
};

// Apply interceptors to all API instances
[authAPI, containerAPI, userAPI, reportAPI].forEach((api) => {
  addRequestInterceptor(api);
  addResponseInterceptor(api);
});

// API Response interface
export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  code: string;
  data?: T;
  error?: string;
}

// Authentication API functions
export const authService = {
  login: async (username: string, password: string): Promise<APIResponse> => {
    const response = await authAPI.post("/auth/login", { username, password });
    return response.data;
  },

  refresh: async (refresh_token: string): Promise<APIResponse> => {
    const response = await authAPI.post("/auth/refresh", { refresh_token });
    return response.data;
  },

  updatePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<APIResponse> => {
    const response = await authAPI.put("/auth/update/password", {
      current_password: currentPassword,
      new_password: newPassword,
    });
    return response.data;
  },
};

// Container API functions
export const containerService = {
  create: async (
    container_name: string,
    image_name: string
  ): Promise<APIResponse> => {
    const response = await containerAPI.post("/containers/create", {
      container_name,
      image_name,
    });
    return response.data;
  },

  delete: async (id: string): Promise<APIResponse> => {
    const response = await containerAPI.delete(`/containers/delete/${id}`);
    return response.data;
  },

  view: async (params?: {
    from?: number;
    to?: number;
    container_id?: string;
    container_name?: string;
    status?: "ON" | "OFF";
    ipv4?: string;
    field?: string;
    order?: "asc" | "desc";
  }): Promise<APIResponse> => {
    const response = await containerAPI.get("/containers/view", { params });
    return response.data;
  },

  export: async (params: {
    field: string;
    order: "asc" | "desc";
    from?: number;
    to?: number;
    container_id?: string;
    container_name?: string;
    status?: "ON" | "OFF";
    ipv4?: string;
  }): Promise<Blob> => {
    const response = await containerAPI.get("/containers/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },

  import: async (file: File): Promise<APIResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await containerAPI.post("/containers/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  start: async (id: string): Promise<APIResponse> => {
    const response = await containerAPI.put(`/containers/update/${id}`, {
      status: "ON",
    });
    return response.data;
  },

  stop: async (id: string): Promise<APIResponse> => {
    const response = await containerAPI.put(`/containers/update/${id}`, {
      status: "OFF",
    });
    return response.data;
  },
};

// User API functions
export const userService = {
  createScope: async (
    scope_name: string,
  ): Promise<APIResponse> => {
    const response = await userAPI.post("/scopes/create", {
      scope_name,
    });
    return response.data;
  },

  listScopes: async (): Promise<APIResponse> => {
    const response = await userAPI.get("/scopes/list");
    return response.data;
  },

  deleteScope: async (scope_name: string): Promise<APIResponse> => {
    const response = await userAPI.delete("/scopes/delete", {
      data: { scope_name }
    });
    return response.data;
  },

  createUser: async (userData: {
    username: string;
    password: string;
    email: string;
    scopes: string[];
  }): Promise<APIResponse> => {
    const response = await userAPI.post("/users/create", userData);
    return response.data;
  },

  listUsers: async (): Promise<APIResponse> => {
    const response = await userAPI.get("/users/list");
    return response.data;
  },

  deleteUser: async (user_id: string): Promise<APIResponse> => {
    const response = await userAPI.delete("/users/delete", {
      data: { user_id }
    });
    return response.data;
  },
};

// Report API functions
export const reportService = {
  sendEmail: async (
    email: string,
    startTime: string,
    endTime?: string
  ): Promise<APIResponse> => {
    const params = { email, start_time: startTime, end_time: endTime };
    const response = await reportAPI.get("/report/mail", { params });
    return response.data;
  },
};

// Initialize auth token on app load
if (typeof window !== "undefined") {
  const token = localStorage.getItem("authToken");
  if (token) {
    setAuthToken(token);
  }
}
