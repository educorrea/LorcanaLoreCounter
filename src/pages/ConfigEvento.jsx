import { useRef, useState } from "react";
import { usePartnerLogo } from "../hooks/usePartnerLogo";
import { readLogoFile } from "../lib/readLogoFile";
import styles from "./Controller.module.css";

function saveError(error) {
  const code = `${error?.code || ""} ${error?.message || ""}`;
  if (code.includes("PERMISSION_DENIED")) {
    return "Não salvou. No Firebase, abra Rules e publique de novo o arquivo database.rules.json.";
  }
  return "Não consegui salvar a logo.";
}

export default function ConfigEvento() {
  const { logo, theme, ready, saveLogo, clearLogo, saveTheme } = usePartnerLogo();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      const dataUrl = await readLogoFile(file);
      await saveLogo(dataUrl);
      setSaved(true);
    } catch (err) {
      setError(err?.message && !err?.code ? err.message : saveError(err));
    } finally {
      setBusy(false);
    }
  };

  const onClear = async () => {
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      await clearLogo();
    } catch (err) {
      setError(saveError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.configMain}>
      <section className={styles.configSection}>
        <h2 className={styles.configTitle}>Logo da loja</h2>
        <p className={styles.overlayHint}>
          Ela entra num espaço fixo no centro, entre a rodada e o tempo. A imagem é ajustada para caber ali, e o menu não muda de tamanho. O overlay de câmeras continua igual.
        </p>
        <div className={`${styles.logoPreview} ${theme === "light" ? styles.logoPreviewLight : ""}`}>
          {logo ? (
            <img src={logo} alt="Logo enviada" />
          ) : (
            <span className={`${styles.logoEmpty} ${theme === "light" ? styles.logoEmptyLight : ""}`}>
              {ready ? "Nenhuma logo ainda" : "Carregando..."}
            </span>
          )}
        </div>
        <input
          ref={inputRef}
          className={styles.fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onFile}
        />
        <div className={styles.configActions}>
          <button className={styles.timerBtn} type="button" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? "Salvando..." : "Enviar logo"}
          </button>
          {logo && (
            <button className={`${styles.timerBtn} ${styles.timerBtnGhost}`} type="button" disabled={busy} onClick={onClear}>
              Tirar logo
            </button>
          )}
        </div>
        {saved && <p className={styles.overlayHint}>Logo no ar.</p>}
        {error && <p className={styles.logoError}>{error}</p>}
      </section>

      <section className={styles.configSection}>
        <h2 className={styles.configTitle}>Centro</h2>
        <div className={styles.seriesSelector}>
          <button
            type="button"
            className={`${styles.seriesBtn} ${theme !== "light" ? styles.seriesBtnActive : ""}`}
            onClick={() => saveTheme("dark").catch((err) => setError(saveError(err)))}
          >
            Layout escuro
          </button>
          <button
            type="button"
            className={`${styles.seriesBtn} ${theme === "light" ? styles.seriesBtnActive : ""}`}
            onClick={() => saveTheme("light").catch((err) => setError(saveError(err)))}
          >
            Layout claro
          </button>
        </div>
        <p className={styles.overlayHint}>
          No claro, o centro fica dourado e as letras vão para o azul escuro. A logo com escrita preta aparece em cima dele.
        </p>
      </section>

      <section className={styles.configSection}>
        <h2 className={styles.configTitle}>Overlay</h2>
        <div className={styles.configActions}>
          <a className={styles.overlayLink} href="/overlay/evento" target="_blank" rel="noopener noreferrer">
            Abrir overlay do evento
          </a>
          <a className={styles.overlayLink} href="/overlay/evento?demo=1" target="_blank" rel="noopener noreferrer">
            Ver exemplo Cards Hall
          </a>
        </div>
        <p className={styles.overlayHint}>
          No OBS, use o overlay do evento no lugar do de câmeras. O buraco da câmera fica no mesmo lugar.
        </p>
      </section>
    </div>
  );
}
