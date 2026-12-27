import { QueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";

export const useAppQueryClient = () => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            retry: (failureCount, error: unknown) => {
              if (axios.isAxiosError(error)) {
                const status = error?.response?.status;

                if ([401, 403, 404].includes(status ?? 0)) {
                  return false;
                }
              }
              return failureCount < 2;
            },
            refetchOnWindowFocus: true,
            refetchOnReconnect: true,
          },
        },
      }),
  );

  return queryClient;
};
