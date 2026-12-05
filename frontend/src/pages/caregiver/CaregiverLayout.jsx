import { useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Bell, ChevronDown, Glasses, Heart, LayoutDashboard, MapPin, RefreshCw, Settings2, ShieldCheck, UserRound, WifiOff } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import useDevices from "../../hooks/useDevices";
import useLivePositions from "../../hooks/useLivePositions";
import AppShell from "../../components/shell/AppShell";
import { Loader, Modal } from "../../components/ui";
import DeviceForm from "../../components/dashboard/DeviceForm";
import SafetyZoneForm from "../../components/dashboard/SafetyZoneForm";
import { connectionState, currentAlerts, dateLabel } from "../../components/dashboard/format";
import { batteryStatus, gpsStatus, syncStatus } from "./shared";
import "../../styles/caregiver.css";

export const CAREGIVER_TITLES = {
  "": "Tableau de bord",
  location: "Localisation & trajets",
  devices: "Mes lunettes",
  alerts: "Notifications & activité",
  settings: "Paramètres du compte",
  help: "Aide & accompagnement",
};

export default function CaregiverLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const section = pathname.replace(/^\/app\/?/, "").split("/")[0];
  const data = useDevices(logout);
  const { devices, device, positions, zone, now, loading, refreshing, error, detailsReady } = data;
  const [modal, setModal] = useState(null);

  const live = useLivePositions(device?.id, data.pushPosition);
  const position = positions.at(-1);
  const apiError = Boolean(error);
  const stale = Boolean(position && now - new Date(position.recorded_at).getTime() > 300000);
  const state = connectionState(device, now, apiError);
  const alerts = currentAlerts(device, position, now, apiError, zone);
  const attention = alerts.filter((alert) => alert.tone !== "neutral");

  const ctx = useMemo(() => ({
    ...data, user, position, stale, state, alerts, attention, live,
    battery: batteryStatus(device),
    gps: gpsStatus(device, position, stale, apiError, now),
    sync: syncStatus(device, now),
    openPairing: () => setModal("pair"),
    openZone: () => setModal("zone"),
  }), [data, user, position, stale, state, alerts, attention, live, device, apiError, now]);

  const nav = [
    { to: "/app", label: "Vue d’ensemble", icon: LayoutDashboard, end: true },
    { to: "/app/location", label: "Localisation", icon: MapPin },
    { to: "/app/devices", label: "Mes lunettes", icon: Glasses },
    { to: "/app/alerts", label: "Notifications", icon: Bell, badge: attention.length },
    { to: "/app/settings", label: "Paramètres du compte", icon: Settings2 },
  ];
  const isSettings = section === "settings";
  const showData = !isSettings && section !== "help";
  const onPaired = () => { data.refresh(); setModal(null); };

  return (
    <AppShell
      role="caregiver"
      nav={nav}
      workspace={{ label: "Espace proche", sub: "Accompagner au quotidien", navLabel: "MON ESPACE", icon: Heart, roleLabel: user.role === "admin" ? "Administrateur" : "Proche accompagnant" }}
      title={CAREGIVER_TITLES[section] ?? "Tableau de bord"}
      user={user}
      onLogout={logout}
      notifications={{ to: "/app/alerts", count: attention.length }}
      helpLink="/app/help"
      settingsLink="/app/settings"
      footer={<>
        <span><ShieldCheck size={14} aria-hidden="true" /> Votre lien avec ceux qui comptent.</span>
        <span>{data.updatedAt ? `Données récupérées à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(data.updatedAt)} · actualisation toutes les 15 s` : "Aucune donnée récupérée"}</span>
      </>}
    >
      {error && showData && (
        <div className="va-api-error" role="alert">
          <WifiOff size={20} aria-hidden="true" />
          <div>
            <strong>Les données n’ont pas pu être actualisées.</strong>
            <p>{error} {data.updatedAt ? `Dernière récupération réussie : ${dateLabel(data.updatedAt)}.` : "Vérifiez que le backend est lancé et que les migrations ont été appliquées."}</p>
          </div>
          <button className="va-text-button" disabled={refreshing} onClick={data.refresh}>Réessayer <RefreshCw size={15} aria-hidden="true" /></button>
        </div>
      )}

      {devices.length > 0 && showData && (
        <div className="va-device-selector">
          <label htmlFor="va-selected-device"><span className="cg-mini-avatar"><UserRound size={16} aria-hidden="true" /></span>Personne accompagnée</label>
          <div className="va-select-wrap">
            <select id="va-selected-device" className="va-select" value={data.selectedId} onChange={(event) => { setModal(null); data.setSelectedId(event.target.value); }}>
              {devices.map((item) => <option value={String(item.id)} key={item.id}>{item.wearer_name} · {item.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
      )}

      {loading && showData
        ? <Loader title="Nous préparons votre espace…">Récupération des lunettes associées à votre compte.</Loader>
        : <Outlet context={ctx} />}

      {modal === "pair" && (
        <Modal eyebrow="Votre espace connecté" title="Associer les lunettes de votre proche" onClose={() => setModal(null)}>
          <DeviceForm onSaved={onPaired} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal === "zone" && device && detailsReady && (
        <Modal eyebrow="Zone de sécurité" title="Définir sa zone de sécurité" onClose={() => setModal(null)}>
          <SafetyZoneForm device={device} zone={zone} position={position} onSaved={() => { data.refresh(); setModal(null); }} />
        </Modal>
      )}
    </AppShell>
  );
}
