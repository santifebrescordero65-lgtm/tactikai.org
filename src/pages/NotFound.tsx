import { Link } from "react-router-dom";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { usePageTitle } from "@/hooks/usePageTitle";

const NotFound = () => {
  usePageTitle("Página no encontrada · TACTIK AI");
  return (
    <div className="tactik-root">
      <SiteNav />
      <section className="notfound">
        <div className="section-label">404</div>
        <h1 className="section-title">Esta página no existe</h1>
        <p className="section-body" style={{ marginBottom: 28 }}>
          El enlace puede estar desactualizado. Vuelve al inicio o abre el generador de Nota de Avance.
        </p>
        <div className="hero-cta">
          <Link to="/generador" className="btn-primary">
            Ir al Generador →
          </Link>
          <Link to="/" className="btn-secondary">
            Inicio
          </Link>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
};

export default NotFound;
