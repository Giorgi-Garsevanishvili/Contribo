"use client";

import { useEffect, useState } from "react";

const updateBodyClass = (isDark: boolean) => {
  const bodies = document.querySelectorAll(".layout-body");

  bodies.forEach((element) => {
    element.classList.remove(isDark ? "bg-qirvex-l" : "bg-qirvex-d");
    element.classList.add(isDark ? "bg-qirvex-d" : "bg-qirvex-l");
  });
};

export function useTheme() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const storedDark = localStorage.getItem("dark");

    const isDark =
      storedDark === null
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
        : storedDark === "true";

    // This is intentional: initialize React state from a browser-only preference.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(isDark);

    updateBodyClass(isDark);
  }, []);

  const toggleTheme = () => {
    const newDark = !dark;

    setDark(newDark);
    localStorage.setItem("dark", String(newDark));
    updateBodyClass(newDark);
  };

  return {
    dark,
    toggleTheme,
  };
}
