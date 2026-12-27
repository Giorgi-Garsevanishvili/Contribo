"use client";

import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { ModalProvider } from "../../../context/ModalContext";
import GeneralModal from "../generalComp/GeneralModal";
import ThemeToggle from "../generalComp/ThemeToggle";
import { QueryClientProvider } from "@tanstack/react-query";
import { useAppQueryClient } from "@/lib/useAppQueryClient";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useAppQueryClient();
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ModalProvider>
          <GeneralModal />
          {children}
          <ThemeToggle />
        </ModalProvider>
      </QueryClientProvider>
    </Provider>
  );
};
