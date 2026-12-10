import { useCallback, useEffect, useState } from "react";
import { onValue, ref, update } from "firebase/database";
import { db } from "../firebase";

const partnerRef = ref(db, "broadcast/partner");

function readLogo(value) {
  const logo = value?.logo;
  if (typeof logo === "string" && logo.startsWith("data:image/")) return logo;
  return null;
}

function readTheme(value) {
  return value?.theme === "light" ? "light" : "dark";
}

export function usePartnerLogo() {
  const [logo, setLogo] = useState(null);
  const [theme, setTheme] = useState("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onValue(
      partnerRef,
      (snap) => {
        const value = snap.val();
        setLogo(readLogo(value));
        setTheme(readTheme(value));
        setReady(true);
      },
      () => setReady(true)
    );
  }, []);

  const saveLogo = useCallback(async (dataUrl) => {
    await update(partnerRef, { logo: dataUrl, updatedAt: Date.now() });
  }, []);

  const clearLogo = useCallback(async () => {
    await update(partnerRef, { logo: null, updatedAt: Date.now() });
  }, []);

  const saveTheme = useCallback(async (next) => {
    await update(partnerRef, { theme: next === "light" ? "light" : "dark" });
  }, []);

  return { logo, theme, ready, saveLogo, clearLogo, saveTheme };
}
