import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, useParams } from "react-router-dom";
import {
  Activity, ArrowDownToLine, ArrowRight, Battery, Bell, CheckCheck, ChevronDown,
  ChevronRight, CircleHelp, Glasses, Heart, History, LayoutDashboard,
  Link2, LoaderCircle, LogOut, MapPin, Menu, Plus, Radio, RefreshCw,
  Settings2, ShieldCheck, Sparkles, UserRound, Wifi, WifiOff, X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import useDevices from "../hooks/useDevices";
import DeviceForm from "../components/dashboard/DeviceForm";
import SafetyZoneForm from "../components/dashboard/SafetyZoneForm";
import AccountSettings from "../components/dashboard/AccountSettings";
import { ageLabel, connectionState, currentAlerts, dateLabel } from "../components/dashboard/format";
import "../dashboard.css";

const GpsMap = lazy(() => import("../components/dashboard/GpsMap"));
const navigation = [
  { path: "", label: "Vue d’ensemble", icon: LayoutDashboard },
  { path: "location", label: "Localisation", icon: MapPin },
  { path: "devices", label: "Mes lunettes", icon: Glasses },
  { path: "alerts", label: "Notifications", icon: Bell },
  { path: "settings", label: "Paramètres du compte", icon: Settings2 },
];
const titles = { "": "Tableau de bord", location: "Localisation & trajets", devices: "Mes lunettes", alerts: "Notifications & activité", settings: "Paramètres du compte", help: "Aide & accompagnement" };

function Pill({ state }) {
  return <span className={`va-pill ${state.tone}`}><i />{state.label}</span>;
}

function Empty({ icon: Icon = Glasses, title, children, action }) {
  return <div className="va-empty"><span className="va-empty-icon"><Icon size={25} /></span><h3>{title}</h3><p>{children}</p>{action}</div>;
}

function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className="va-modal" aria-labelledby="va-dialog-title" onCancel={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
    <div className="va-card-heading"><div><span className="va-overline">VOTRE ESPACE CONNECTÉ</span><h2 id="va-dialog-title">{title}</h2></div><button className="va-icon-button" onClick={onClose} aria-label="Fermer"><X size={20} /></button></div>
    {children}
  </dialog>;
}

function EventList({ events, compact = false }) {
  const visible = compact ? events.slice(0, 4) : events;
  if (!visible.length) return <Empty icon={Activity} title="L’activité s’affichera ici">Les événements des lunettes seront conservés au fil de leurs transmissions.</Empty>;
  return <ol className="va-event-list">{visible.map((event) => <li key={event.id}>
    <span className={`va-event-icon ${event.severity === "warning" ? "warning" : ""}`}>{event.kind === "paired" ? <Link2 size={16} /> : event.kind.startsWith("zone") ? <ShieldCheck size={16} /> : event.kind === "low_battery" ? <Battery size={16} /> : <Radio size={16} />}</span>
    <div><p>{event.message}</p><time dateTime={event.created_at}>{dateLabel(event.created_at)}</time></div>
  </li>)}</ol>;
}

function CurrentAlerts({ alerts }) {
  const labels = { battery: "Batterie faible", gps: "Suivi GPS", zone: "Zone de sécurité", connection: "Connexion du dispositif" };
  return <ul className="va-current-alerts">{alerts.map((alert) => <li key={alert.id} className={alert.tone}>
    <span><Bell size={18} /></span><div><strong>{labels[alert.id]}</strong><p>{alert.message}</p></div>
  </li>)}</ul>;
}

function DeviceSummary({ device, state, now, showManage = true }) {
  return <section className="va-card va-device-card">
    <div className="va-card-heading"><h2>Les lunettes de votre proche</h2><Glasses size={19} /></div>
    <div className="va-glasses-visual"><span className="va-orbit" /><span className="va-orbit second" /><Glasses size={115} strokeWidth={1.15} /><span className="va-device-tag">VISIONASSIST <span>SMART CARE</span></span></div>
    {device ? <>
      <div className="va-device-name"><h3>{device.name}</h3><Pill state={state} /></div>
      <p className="va-device-wearer"><UserRound size={14} /> {device.wearer_name}</p>
      <div className="va-battery-label"><span><Battery size={17} /> Dernière charge reçue</span><strong>{device.battery_level === null ? "—" : `${device.battery_level} %`}</strong></div>
      <div className={`va-battery-track ${device.battery_level !== null && device.battery_level <= 20 ? "low" : ""}`} role="meter" aria-label="Dernier niveau de batterie reçu" aria-valuemin={0} aria-valuemax={100} aria-valuenow={device.battery_level ?? undefined} aria-valuetext={device.battery_level === null ? "Niveau inconnu" : `${device.battery_level} %`}><span style={{ width: `${device.battery_level ?? 0}%` }} /></div>
      <div className="va-device-facts"><span>Dernière synchronisation<strong>{ageLabel(device.last_seen, now)}</strong></span><span>N° de série<strong>{device.serial_number}</strong></span></div>
      {showManage && <Link className="va-card-link" to="/app/devices">Gérer mon dispositif <ArrowRight size={16} /></Link>}
    </> : <div className="va-device-unpaired"><h3>Un lien, plus de sérénité.</h3><p>Retrouvez ici la batterie et l’état des lunettes de votre proche après leur association.</p></div>}
  </section>;
}

function downloadPositions(positions, device) {
  const rows = ["date_utc,latitude,longitude,precision_metres", ...positions.map((p) => `${p.recorded_at},${p.latitude},${p.longitude},${p.accuracy_m ?? ""}`)];
  const url = URL.createObjectURL(new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `visionassist-positions-${device.id}.csv`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { section = "" } = useParams();
  const data = useDevices(logout);
  const { devices, device, positions, events, zone, now, loading, refreshing, error, detailsReady } = data;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [history, setHistory] = useState(false);
  const [eventFilter, setEventFilter] = useState("all");
  const position = positions.at(-1);
  const state = connectionState(device, now, Boolean(error));
  const alerts = currentAlerts(device, position, now, Boolean(error), zone);
  const attention = alerts.filter((alert) => alert.tone !== "neutral");
  const stale = Boolean(position && now - new Date(position.recorded_at).getTime() > 300000);
  const initials = user.full_name.split(/\s+/).filter(Boolean).slice(0, 2).map((name) => name[0]).join("").toUpperCase();
  const historyPositions = positions.filter((p) => now - new Date(p.recorded_at).getTime() <= data.hours * 3600000);
  useEffect(() => { document.title = `${titles[section] ?? "Tableau de bord"} · VisionAssist`; }, [section]);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement;
    const sidebar = document.querySelector(".va-sidebar");
    const controls = [...sidebar.querySelectorAll("a, button")];
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    controls[0]?.focus();
    function onKey(event) {
      if (event.key === "Escape") setMobileOpen(false);
      if (event.key !== "Tab") return;
      if (event.shiftKey && document.activeElement === controls[0]) {
        event.preventDefault();
        controls.at(-1)?.focus();
      } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
        event.preventDefault();
        controls[0]?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [mobileOpen]);
  if (section === "profile") return <Navigate to="/app/settings" replace />;
  if (!Object.hasOwn(titles, section)) return <Navigate to="/app" replace />;
  const pairButton = <button className="va-button" onClick={() => setModal("pair")}><Plus size={17} /> Associer des lunettes</button>;
  const onPaired = () => { data.refresh(); setModal(null); };

  const mapCard = <section className="va-card va-map-card">
    <div className="va-card-heading"><div><h2><MapPin size={19} /> Localisation de votre proche</h2><p>{position ? `Dernière réception : ${dateLabel(position.recorded_at)}` : "Sa dernière position, à portée de regard."}</p></div><span className={`va-pill ${position && !stale && !error ? "success" : "neutral"}`}><i />{error ? "Non actualisé" : position ? stale ? "Position ancienne" : "GPS reçu" : "En attente du GPS"}</span></div>
    <Suspense fallback={<div className="va-map-loading"><LoaderCircle className="va-spin" /> Chargement de la carte…</div>}><GpsMap key={device?.id ?? "unpaired"} device={device} positions={positions} zone={zone} showHistory={history} stale={stale || Boolean(error)} /></Suspense>
    <div className="va-map-footer"><span><MapPin size={15} />{position ? `${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}` : "Aucune coordonnée disponible"}{position?.accuracy_m ? ` · précision ± ${Math.round(position.accuracy_m)} m` : ""}</span><button className="va-text-button" disabled={!positions.length} aria-pressed={history} onClick={() => setHistory(!history)}><History size={15} />{history ? "Masquer le trajet" : "Afficher le trajet"}</button></div>
  </section>;

  return <div className="va-app">
    <a className="skip-link" href="#va-main">Aller au contenu</a>
    {mobileOpen && <button className="va-sidebar-backdrop" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`va-sidebar ${mobileOpen ? "open" : ""}`}>
      <Link to="/" className="va-brand"><span><Glasses size={26} /></span><div>Vision<span>Assist</span><small>PLUS PROCHES, PLUS SEREINS.</small></div></Link>
      <div className="va-workspace-label"><span className="va-workspace-mark"><Heart size={17} /></span><div>Espace proche<small>Accompagner au quotidien</small></div><ShieldCheck size={16} /></div>
      <span className="va-nav-label">MON ESPACE</span>
      <nav aria-label="Navigation de l’espace proche">{navigation.map(({ path, label, icon: Icon }) => <NavLink key={path} to={`/app${path ? `/${path}` : ""}`} end onClick={() => setMobileOpen(false)}><Icon size={19} /><span>{label}</span>{path === "alerts" && attention.length > 0 && <span className="va-nav-count">{attention.length}</span>}</NavLink>)}</nav>
      <div className="va-sidebar-bottom"><div className="va-care-note"><span><Heart size={20} /></span><strong>La présence, même à distance.</strong><p>Un espace pensé pour veiller sur ceux qui comptent.</p></div><NavLink to="/app/help" className="va-help-link" onClick={() => setMobileOpen(false)}><CircleHelp size={19} /> Aide & accompagnement <ChevronRight size={15} /></NavLink><button className="va-logout" onClick={logout}><LogOut size={18} /> Se déconnecter</button></div>
    </aside>
    <div className="va-workspace">
      <header className="va-topbar"><div className="va-breadcrumb"><button className="va-icon-button va-menu-toggle" aria-label="Ouvrir le menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><Menu size={22} /></button><span>Mon espace</span><ChevronRight size={14} /><strong>{titles[section]}</strong></div><div className="va-topbar-actions"><Link to="/app/alerts" className="va-notification-button" aria-label={`Notifications, ${attention.length} point${attention.length > 1 ? "s" : ""} à vérifier`}><Bell size={20} />{attention.length > 0 && <i />}</Link><span className="va-topbar-divider" /><div className="va-account"><span className="va-avatar">{initials}</span><div><strong>{user.full_name}</strong><small>{user.role === "admin" ? "Administrateur" : "Proche accompagnant"}</small></div></div></div></header>
      <main id="va-main" className="va-main" tabIndex={-1}>
        <div className="va-page-heading"><div><span className="va-overline">{section === "settings" ? "VOTRE COMPTE VISIONASSIST" : section ? "TOUJOURS À VOS CÔTÉS" : "VOTRE ESPACE DE SÉRÉNITÉ"}</span><h1>{section ? titles[section] : <>Bonjour {user.full_name.split(" ")[0]} <span className="va-greeting-sun">☀</span></>}</h1><p>{section === "settings" ? "Gérez vos informations personnelles et votre accès à VisionAssist." : section ? "Les informations utiles pour accompagner votre proche." : "Un regard sur l’essentiel, pour garder le lien avec votre proche."}</p></div><div className="va-page-actions">{section !== "settings" && <button className="va-button secondary va-refresh" disabled={refreshing} onClick={data.refresh}><RefreshCw size={16} className={refreshing ? "va-spin" : ""} /> Actualiser</button>}<span className="va-today">{new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(now)}</span></div></div>
        {error && section !== "settings" && <div className="va-api-error" role="alert"><WifiOff size={20} /><div><strong>Les données n’ont pas pu être actualisées.</strong><p>{error} {data.updatedAt ? `Dernière récupération réussie : ${dateLabel(data.updatedAt)}.` : "Vérifiez que le backend est lancé et que les migrations ont été appliquées."}</p></div><button className="va-text-button" disabled={refreshing} onClick={data.refresh}>Réessayer <RefreshCw size={15} /></button></div>}
        {devices.length > 0 && section !== "settings" && <div className="va-device-selector"><label htmlFor="va-selected-device"><span className="va-mini-avatar"><UserRound size={17} /></span>Personne accompagnée</label><div className="va-select-wrap"><select id="va-selected-device" value={data.selectedId} onChange={(event) => { setModal(null); data.setSelectedId(event.target.value); }}>{devices.map((item) => <option value={String(item.id)} key={item.id}>{item.wearer_name} · {item.name}</option>)}</select><ChevronDown size={15} /></div></div>}
        {loading && section !== "settings" ? <div className="va-initial-loading" role="status"><LoaderCircle className="va-spin" size={26} /><h2>Nous préparons votre espace…</h2><p>Récupération des lunettes associées à votre compte.</p></div> : <>
          {section === "" && <>
            <section className="va-welcome-banner"><div><span className="va-banner-eyebrow"><span /> À SES CÔTÉS, OÙ QUE VOUS SOYEZ</span><h2>{device ? `Veillez sur ${device.wearer_name}, en toute simplicité.` : "Votre présence fait toute la différence."}</h2><p>{device ? "Localisation, batterie, notifications : les informations de ses lunettes réunies ici." : "Associez ses lunettes et retrouvez les informations essentielles de son quotidien."}</p>{pairButton}</div><div className="va-banner-art" aria-hidden="true"><span className="va-banner-ring" /><span className="va-banner-ring second" /><Glasses size={103} strokeWidth={1.2} /><span className="va-banner-heart"><Heart size={22} /></span><span className="va-banner-location"><MapPin size={22} /></span></div></section>
            <div className="va-stats">
              <article className="va-stat"><span className={`va-stat-icon ${state.tone}`}><Wifi size={21} /></span><div><span>État des lunettes</span><strong className={state.tone}>{state.label}</strong><small>{state.description}</small></div></article>
              <article className="va-stat"><span className="va-stat-icon teal"><Battery size={22} /></span><div><span>Batterie</span><strong>{device?.battery_level == null ? "—" : <>{device.battery_level}<em>%</em></>}</strong><small>{device?.battery_level == null ? "Niveau non communiqué" : "Dernier niveau transmis"}</small></div></article>
              <article className="va-stat"><span className="va-stat-icon blue"><MapPin size={21} /></span><div><span>Dernière position</span><strong>{position ? stale ? "Ancienne" : "GPS reçu" : "—"}</strong><small>{position ? ageLabel(position.recorded_at, now) : "Aucune position transmise"}</small></div></article>
              <article className="va-stat"><span className={`va-stat-icon ${attention.length ? "warning" : "purple"}`}><Bell size={21} /></span><div><span>Points à vérifier</span><strong>{attention.length.toString().padStart(2, "0")}</strong><small>{!device ? "En attente d’un dispositif" : attention.length ? "Votre attention est nécessaire" : "Aucun problème signalé reçu"}</small></div></article>
            </div>
            <div className="va-primary-grid">{mapCard}<DeviceSummary device={device} state={state} now={now} /></div>
            <div className="va-secondary-grid"><section className="va-card"><div className="va-card-heading"><h2><Activity size={19} /> Activité récente</h2><Link className="va-text-button" to="/app/alerts">Tout voir <ArrowRight size={15} /></Link></div><EventList events={events} compact /></section><section className="va-card va-zone-card"><div className="va-card-heading"><h2><ShieldCheck size={19} /> Un périmètre rassurant</h2><span className="va-pill neutral">{zone ? "Configuré" : "À découvrir"}</span></div><div className="va-zone-illustration" aria-hidden="true"><span /><ShieldCheck size={30} /></div><h3>{zone ? zone.name : "Définissez une zone de sécurité"}</h3><p>{zone ? `Un rayon de ${zone.radius_m} m autour du point choisi. Les nouvelles positions reçues permettent de détecter une sortie.` : "Choisissez un périmètre et retrouvez les sorties de zone dans les notifications de l’application."}</p><button className="va-text-button" disabled={!device || !detailsReady} onClick={() => setModal("zone")}>{zone ? "Gérer ma zone" : "Configurer une zone"} <ArrowRight size={16} /></button>{!device && <small>Disponible après l’association des lunettes.</small>}</section></div>
          </>}
          {section === "location" && <>
            <div className="va-section-toolbar"><div><span className="va-overline">LE FIL DE SES DÉPLACEMENTS</span><p>Positions réellement reçues · 500 points maximum par période.</p></div><div><label htmlFor="va-history-hours">Période</label><select id="va-history-hours" value={data.hours} onChange={(e) => data.setHours(Number(e.target.value))}><option value={24}>Dernières 24 heures</option><option value={72}>3 derniers jours</option><option value={168}>7 derniers jours</option></select><button className="va-button secondary" disabled={!historyPositions.length || Boolean(error)} onClick={() => downloadPositions(historyPositions, device)}><ArrowDownToLine size={16} /> Exporter CSV</button></div></div>
            {mapCard}
            <section className="va-card va-history-card"><div className="va-card-heading"><h2><History size={19} /> Historique des positions</h2><span className="va-pill neutral">{historyPositions.length} point{historyPositions.length > 1 ? "s" : ""}</span></div>{historyPositions.length ? <div className="va-table-scroll"><table><thead><tr><th>Date de réception</th><th>Latitude</th><th>Longitude</th><th>Précision</th></tr></thead><tbody>{[...historyPositions].reverse().map((p) => <tr key={p.id}><td>{dateLabel(p.recorded_at)}</td><td>{p.latitude.toFixed(6)}</td><td>{p.longitude.toFixed(6)}</td><td>{p.accuracy_m ? `± ${Math.round(p.accuracy_m)} m` : "Non communiquée"}</td></tr>)}</tbody></table></div> : <Empty icon={MapPin} title="Aucun trajet pour cette période">Les positions reçues des lunettes alimenteront cet historique. Une position plus ancienne reste visible sur la carte, si elle existe.</Empty>}</section>
          </>}
          {section === "devices" && <div className="va-settings-grid">
            <DeviceSummary device={device} state={state} now={now} showManage={false} />
            <section className="va-card"><div className="va-card-heading"><h2><Link2 size={19} /> Associer des lunettes</h2></div><p className="va-section-description">Utilisez le code remis avec le dispositif. Les lunettes déjà associées à un autre compte ne peuvent pas être réclamées.</p><DeviceForm key="new-device" onSaved={onPaired} /></section>
            {device && <>
              <section className="va-card" id="va-device-profile"><div className="va-card-heading"><h2><UserRound size={19} /> Profil du porteur et des lunettes</h2></div><div className="va-profile-intro"><span className="va-profile-avatar"><UserRound size={34} /></span><div><h3>{device.wearer_name}</h3><p>Accompagné(e) grâce à {device.name}</p></div></div><DeviceForm key={device.id} device={device} onSaved={data.refresh} /></section>
              <section className="va-card" id="va-device-zone"><div className="va-card-heading"><h2><ShieldCheck size={19} /> Zone de sécurité</h2></div>{detailsReady ? <SafetyZoneForm key={`${device.id}-${zone?.name}-${zone?.latitude}-${zone?.longitude}-${zone?.radius_m}`} device={device} zone={zone} position={position} onSaved={data.refresh} /> : <p className="va-section-description">Chargement de la zone de sécurité…</p>}</section>
              <section className="va-card va-full-width"><div className="va-card-heading"><h2><Settings2 size={19} /> Informations du dispositif</h2></div><dl className="va-definition-list"><div><dt>Numéro de série</dt><dd>{device.serial_number}</dd></div><div><dt>Associées depuis le</dt><dd>{dateLabel(device.claimed_at)}</dd></div><div><dt>Dernière transmission</dt><dd>{dateLabel(device.last_seen)}</dd></div><div><dt>État enregistré</dt><dd>{state.label}</dd></div></dl><p className="va-note"><Radio size={17} /> Les données sont vérifiées toutes les 15 secondes. Après 2 minutes sans transmission, l’état devient « Données anciennes ».</p></section>
            </>}
          </div>}
          {section === "alerts" && <div className="va-notifications-layout"><section className="va-card"><div className="va-card-heading"><h2><Bell size={19} /> À vérifier maintenant</h2><span className="va-pill neutral">{alerts.length}</span></div>{alerts.length ? <CurrentAlerts alerts={alerts} /> : <Empty icon={CheckCheck} title={device ? "Aucun point à vérifier" : "Aucune lunette associée"}>{device ? "Aucun problème n’est signalé par les dernières données reçues." : "Associez des lunettes pour recevoir leur état et leurs alertes."}</Empty>}</section><section className="va-card"><div className="va-card-heading"><h2><History size={19} /> Journal des événements</h2><label className="va-sr-only" htmlFor="va-event-filter">Filtrer les événements</label><select id="va-event-filter" value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}><option value="all">Toute l’activité</option><option value="warning">Alertes uniquement</option></select></div><p className="va-section-description">100 événements récents maximum. Les alertes de batterie et de sortie de zone sont enregistrées à la réception des transmissions. Les avertissements de données anciennes sont calculés à l’écran.</p><EventList events={eventFilter === "warning" ? events.filter((e) => e.severity === "warning") : events} /></section></div>}
          {section === "settings" && <AccountSettings />}
          {section === "help" && <div className="va-help-grid"><section className="va-card"><span className="va-empty-icon"><CircleHelp size={26} /></span><h2>Un peu d’aide, à chaque étape.</h2><p className="va-section-description">Retrouvez les étapes essentielles pour accompagner votre proche avec VisionAssist.</p>{[
            ["Comment associer les lunettes ?", "Dans « Mes lunettes », saisissez le code de jumelage remis par votre fournisseur, le nom de votre proche et celui du dispositif. Une association réussie ne confirme pas encore que les lunettes sont en ligne."],
            ["Pourquoi la position ne s’affiche-t-elle pas ?", "La carte utilise uniquement les coordonnées transmises par les lunettes. Vérifiez que le dispositif est allumé, dispose d’une connexion réseau et peut recevoir un signal GPS. Sans transmission, aucune position n’est estimée."],
            ["Que signifie « Données anciennes » ?", "Aucune transmission n’a été reçue depuis plus de 2 minutes. La dernière position GPS est signalée comme ancienne après 5 minutes. Les valeurs restent celles de la dernière transmission reçue."],
            ["Comment fonctionnent les zones de sécurité ?", "Définissez un centre et un rayon dans la section « Zone de sécurité » de « Mes lunettes ». Chaque nouvelle position reçue est comparée à ce périmètre. Une sortie génère une alerte visible dans les notifications de l’application. Aucune notification par SMS ou email n’est envoyée."],
            ["Puis-je consulter une adresse ou des lieux fréquents ?", "Pour le moment, seules les coordonnées GPS reçues sont affichées. La recherche d’adresse et l’identification des lieux fréquents ne sont pas encore intégrées."],
            ["Qui contacter en cas de problème ?", "Pour un code invalide, une panne des lunettes ou une difficulté de connexion persistante, contactez le fournisseur ou l’équipe qui vous a remis le dispositif, en indiquant son numéro de série."],
          ].map(([title, answer]) => <details className="va-faq" key={title}><summary>{title}<ChevronDown size={17} /></summary><p>{answer}</p></details>)}</section><aside className="va-help-aside"><section className="va-card va-help-note"><ShieldCheck size={30} /><h2>Des informations pour mieux accompagner.</h2><p>VisionAssist vous aide à suivre les transmissions des lunettes. Une absence de données ne permet pas de connaître la situation actuelle de votre proche.</p><Link className="va-button secondary" to="/app/devices"><Glasses size={17} /> Vérifier mes lunettes</Link></section><section className="va-card"><h2><Sparkles size={20} /> Pour aller plus loin</h2><p className="va-section-description">Lieux favoris, adresses des positions et notifications hors de l’application pourront compléter le suivi lors d’une prochaine étape.</p></section></aside></div>}
        </>}
        <footer className="va-footer"><span><ShieldCheck size={14} /> Votre lien avec ceux qui comptent.</span><span>{data.updatedAt ? `Données récupérées à ${new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(data.updatedAt)} · Actualisation toutes les 15 s` : "Aucune donnée récupérée"}<span className="va-footer-dot">·</span>VisionAssist</span></footer>
      </main>
    </div>
    {modal === "pair" && <Modal title="Associer les lunettes de votre proche" onClose={() => setModal(null)}><DeviceForm onSaved={onPaired} onCancel={() => setModal(null)} /></Modal>}
    {modal === "zone" && device && <Modal title="Définir sa zone de sécurité" onClose={() => setModal(null)}><SafetyZoneForm device={device} zone={zone} position={position} onSaved={() => { data.refresh(); setModal(null); }} /></Modal>}
  </div>;
}
