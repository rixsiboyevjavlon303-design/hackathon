"use client";

import { useState } from "react";

export function useLocaleSafe() {
  const [locale] = useState(() => {
    if (typeof window === "undefined") return "uz";
    const first = window.location.pathname.split("/").filter(Boolean)[0];
    return first === "ru" || first === "en" ? first : "uz";
  });
  return locale;
}
