import { useState } from "react";
import rules from "../../database.rules.json";
import { loginErrorMessage } from "./authErrors";
import { useAuth } from "./AuthProvider";
import styles from "./Login.module.css";

const RULES_TEXT = JSON.stringify(rules, null, 2);

function CopyButton({ text, label, className }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? "Copiado" : label}
    </button>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={`${styles.card} ${styles.form}`} onSubmit={onSubmit}>
        <div>
          <div className={styles.kicker}>Lorcana</div>
          <h1 className={styles.title}>Entrar</h1>
        </div>
        <p className={styles.lead}>
          Contador e Config ficam só para quem tem conta. O overlay da live continua aberto no OBS.
        </p>
        <label>
          E-mail
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className={styles.error}>{error}</p>}
        <button className={styles.primary} type="submit" disabled={submitting}>
          {submitting ? "Entrando..." : "Entrar"}
        </button>
        <p className={styles.hint}>
          Não tem cadastro nesta tela. A conta é criada no Firebase e depois liberada na lista de operadores.
        </p>
      </form>
    </div>
  );
}

function PendingAccess() {
  const { user, logout } = useAuth();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div>
          <div className={styles.kicker}>Lorcana</div>
          <h1 className={styles.title}>Conta sem acesso</h1>
        </div>
        <p className={styles.lead}>
          {user?.email || "Esta conta"} entrou, mas ainda não pode alterar a partida.
        </p>
        <ol className={styles.steps}>
          <li>No Firebase, abra Authentication e crie o usuário, se ainda não existir.</li>
          <li>No Realtime Database, crie operators / o UID abaixo, com o valor true (booleano, sem aspas).</li>
          <li>Em Rules, cole as regras abaixo e publique. Sem isso, a tela pede senha, mas o placar continua aberto.</li>
        </ol>
        <code className={styles.uid}>{user?.uid}</code>
        <div className={styles.actions}>
          <CopyButton className={styles.ghost} text={user?.uid || ""} label="Copiar UID" />
          <CopyButton className={styles.ghost} text={RULES_TEXT} label="Copiar regras" />
        </div>
        <pre className={styles.rules}>{RULES_TEXT}</pre>
        <button className={styles.primary} type="button" onClick={logout}>
          Sair
        </button>
      </div>
    </div>
  );
}

export function SignOutButton() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <button
      type="button"
      className={styles.signOut}
      title={user.email || "Sair"}
      onClick={() => {
        if (window.confirm("Sair da conta neste aparelho?")) logout();
      }}
    >
      Sair
    </button>
  );
}

export default function LoginGate({ children }) {
  const { user, allowed, ready } = useAuth();

  if (!ready) {
    return (
      <div className={styles.page}>
        <p className={styles.lead}>Conectando...</p>
      </div>
    );
  }

  if (!user) return <LoginForm />;
  if (!allowed) return <PendingAccess />;
  return children;
}
