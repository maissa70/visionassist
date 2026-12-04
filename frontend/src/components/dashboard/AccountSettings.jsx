import { useState } from "react";
import { Check, LoaderCircle, LogOut, Save, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../api/client";

export default function AccountSettings() {
  const { user, updateAccount, logout } = useAuth();
  const [fullName, setFullName] = useState(user.full_name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const emailChanged = email.trim().toLowerCase() !== user.email.toLowerCase();

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const payload = { full_name: fullName.trim(), email: email.trim() };
      if (emailChanged) payload.current_password = password;
      const updated = await updateAccount(payload);
      setFullName(updated.full_name);
      setEmail(updated.email);
      setPassword("");
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return <div className="va-settings-grid va-account-settings">
    <section className="va-card">
      <div className="va-card-heading"><h2><UserRound size={20} /> Informations personnelles</h2></div>
      <p className="va-section-description">Gérez votre nom et l’adresse email utilisée pour vous connecter.</p>
      <form className="va-form" onSubmit={submit} aria-busy={busy}>
        <label>Nom complet<input name="full_name" autoComplete="name" value={fullName} onChange={(e) => { setFullName(e.target.value); setSaved(false); }} required minLength={2} maxLength={100} disabled={busy} /></label>
        <label>Adresse email<input name="email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setSaved(false); }} required disabled={busy} /></label>
        {emailChanged && <label>Mot de passe actuel<input name="current_password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required maxLength={72} disabled={busy} /><span>Confirmez votre mot de passe pour changer d’adresse email.</span></label>}
        {error && <p className="va-feedback error" role="alert">{error}</p>}
        {saved && <p className="va-feedback success" role="status"><Check size={17} /> Votre compte a été mis à jour.</p>}
        <div className="va-form-actions"><button className="va-button" disabled={busy}>{busy ? <LoaderCircle size={17} className="va-spin" /> : <Save size={17} />}{busy ? "Enregistrement…" : "Enregistrer les modifications"}</button></div>
      </form>
    </section>
    <section className="va-card">
      <div className="va-card-heading"><h2><ShieldCheck size={20} /> Votre accès</h2></div>
      <dl className="va-definition-list"><div><dt>Type de compte</dt><dd>{user.role === "admin" ? "Administrateur" : "Proche / aidant"}</dd></div><div><dt>Adresse de connexion</dt><dd>{user.email}</dd></div></dl>
      <p className="va-section-description">Pour utiliser un autre compte ou terminer votre session sur cet appareil, déconnectez-vous.</p>
      <button className="va-button secondary" onClick={logout}><LogOut size={17} /> Se déconnecter</button>
    </section>
  </div>;
}
