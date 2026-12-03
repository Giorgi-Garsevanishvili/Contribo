"use client";

import { useEffect, useState } from "react";

type AppInfo = {
  releaseName: string;
};

export function useAppInfo() {
  const [appInfo, setAppInfo] = useState<AppInfo>({
    releaseName: "Contribo",
  });

  useEffect(() => {
    async function fetchAppInfo() {
      try {
        const response = await fetch("/api/app-info");

        if (!response.ok) return;

        const data: AppInfo = await response.json();

        setAppInfo(data);
      } catch (error) {
        console.error("Failed to fetch app information:", error);
      }
    }

    fetchAppInfo();
  }, []);

  return appInfo;
}
