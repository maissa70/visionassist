import { Glasses } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand">
        <Glasses aria-hidden="true" /> VisionAssist
      </Link>
      <main className="card">
        <h1>{title}</h1>
        {subtitle && <p className="sub">{subtitle}</p>}
        {children}
      </main>
    </div>
  );
}