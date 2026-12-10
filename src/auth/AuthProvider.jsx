import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { onValue, ref } from "firebase/database";
import { app, db } from "../firebase";

const auth = getAuth(app);

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [allowed, setAllowed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let operatorUnsub = () => {};

    const unsub = onAuthStateChanged(auth, (next) => {
      operatorUnsub();
      operatorUnsub = () => {};
      setUser(next);

      if (!next) {
        setAllowed(false);
        setReady(true);
        return;
      }

      operatorUnsub = onValue(
        ref(db, `operators/${next.uid}`),
        (snap) => {
          setAllowed(snap.val() === true);
          setReady(true);
        },
        () => {
          setAllowed(false);
          setReady(true);
        }
      );
    });

    return () => {
      unsub();
      operatorUnsub();
    };
  }, []);

  const login = useCallback((email, password) => {
    return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  }, []);

  const logout = useCallback(() => signOut(auth), []);

  return (
    <AuthContext.Provider value={{ user, allowed, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth precisa ficar dentro de AuthProvider");
  return value;
}
