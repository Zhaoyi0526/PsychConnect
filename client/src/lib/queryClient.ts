import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Try to parse as JSON first, fallback to text
    let errorInfo: string;
    
    try {
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorJson = await res.json();
        errorInfo = errorJson.message || JSON.stringify(errorJson);
      } else {
        errorInfo = await res.text();
      }
    } catch (error) {
      // If JSON parsing fails, fallback to getting response text
      errorInfo = await res.text() || res.statusText;
    }
    
    throw new Error(errorInfo);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false, // Disable automatic refetching on window focus
      staleTime: 120000, // Consider data stale after 2 minutes
      gcTime: 300000, // Keep unused data in cache for 5 minutes
      retry: 1, // Allow one retry on failure
    },
    mutations: {
      retry: 1, // Allow one retry on failure for mutations too
    },
  },
});
