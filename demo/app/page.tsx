import Link from "next/link";

export default function Home() {
  return (
    <main className="home">
      <h1 className="wordmark" aria-label="Diip">
        d<span className="wordmark-i">ii</span>p
      </h1>
      <p className="home-lead">Mira la escena antes de elegir el capítulo. Abre cada vista en su propia pestaña.</p>
      <ul className="home-links">
        <li>
          <Link className="home-link" href="/tutor">
            <span className="home-link-title">Vista del tutor</span>
            <span className="home-link-desc">Revisa escenas y decide por versión. Pide el PIN que muestra la terminal.</span>
            <span className="home-link-go" aria-hidden="true">Abrir →</span>
          </Link>
        </li>
        <li>
          <Link className="home-link" href="/tv">
            <span className="home-link-title">Vista TV</span>
            <span className="home-link-desc">El niño elige entre los títulos aprobados. Se maneja con flechas y Enter.</span>
            <span className="home-link-go" aria-hidden="true">Abrir →</span>
          </Link>
        </li>
      </ul>
      <p className="home-note">Demo local con datos ficticios y clips propios.</p>
    </main>
  );
}
