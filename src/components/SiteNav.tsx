import { Link, NavLink } from "react-router-dom";

interface SiteNavProps {
  /** Small uppercase label shown in the middle of the bar (e.g. the current tool). */
  context?: string;
}

const SiteNav = ({ context }: SiteNavProps) => (
  <nav className="nav">
    <Link to="/" className="nav-brand" aria-label="TACTIK AI, inicio">
      <div className="nav-logo">TA</div>
      <div className="nav-wordmark">TACTIK AI</div>
    </Link>
    {context && <div className="nav-context">{context}</div>}
    <div className="nav-links">
      <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
        Inicio
      </NavLink>
      <Link to="/#en-campo" className="nav-link">
        En el Campo
      </Link>
      <NavLink to="/generador" className="btn-nav">
        Generar Brief →
      </NavLink>
    </div>
  </nav>
);

export default SiteNav;
