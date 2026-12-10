import { useCallback, useEffect, useState } from "react";
import { onValue, ref, set } from "firebase/database";
import { db } from "../firebase";

const partnerRef = ref(db, "broadcast/partner");

function readLogo(value) {
  const logo = value?.logo;
  if (typeof logo === "string" && logo.startsWith("data:image/")) return logo;
  return null;
}

export function usePartnerLogo() {
  const [logo, setLogo] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onValue(
      partnerRef,
      (snap) => {
        setLogo(readLogo(snap.val()));
        setReady(true);
      },
      () => setReady(true)
    );
  }, []);

  const saveLogo = useCallback(async (dataUrl) => {
    await set(partnerRef, { logo: dataUrl, updatedAt: Date.now() });
  }, []);

  const clearLogo = useCallback(async () => {
    await set(partnerRef, null);
  }, []);

  return { logo, ready, saveLogo, clearLogo };
}
