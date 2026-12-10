import { useSearchParams } from "react-router-dom";
import { usePartnerLogo } from "../hooks/usePartnerLogo";
import OverlayCameras from "./OverlayCameras";

const SAMPLE_LOGO = "/brand/cards-hall.png";

/** Mesmo palco do overlay com câmeras, com a logo da loja no centro do tempo. */
export default function OverlayEvento() {
  const [params] = useSearchParams();
  const demo = params.has("demo");
  const { logo, theme } = usePartnerLogo();
  const logoSrc = logo || (demo ? SAMPLE_LOGO : null);
  const light = theme === "light" || (demo && params.get("tema") === "claro");
  return <OverlayCameras logoSrc={logoSrc} light={light} />;
}
