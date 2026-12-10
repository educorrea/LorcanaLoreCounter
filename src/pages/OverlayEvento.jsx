import { useSearchParams } from "react-router-dom";
import { usePartnerLogo } from "../hooks/usePartnerLogo";
import OverlayCameras from "./OverlayCameras";

const SAMPLE_LOGO = "/brand/cards-hall.png";

/** Mesmo palco do overlay com câmeras, com a logo da loja no centro do tempo. */
export default function OverlayEvento() {
  const [params] = useSearchParams();
  const { logo } = usePartnerLogo();
  const logoSrc = logo || (params.has("demo") ? SAMPLE_LOGO : null);
  return <OverlayCameras logoSrc={logoSrc} />;
}
