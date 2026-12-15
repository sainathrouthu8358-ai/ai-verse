import { useCallback, useEffect, useState } from "react";

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggle = useCallback(() => {
    setDark((d) => {
      localStorage.setItem("aiverse:theme", d ? "light" : "dark");
      return !d;
    });
  }, []);

  return { dark, toggle };
}
