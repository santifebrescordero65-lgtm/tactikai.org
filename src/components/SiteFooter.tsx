import { Link } from "react-router-dom";

const SiteFooter = () => (
  <footer className="site-footer">
    <Link to="/" className="footer-brand">
      <div className="footer-logo">TA</div>
      <div className="footer-name">TACTIK AI</div>
    </Link>
    <p>Inteligencia comercial accionable · tactikai.org</p>
  </footer>
);

export default SiteFooter;
