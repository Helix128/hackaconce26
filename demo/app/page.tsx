import Link from "next/link";

export default function Home() {
  return (
    <main className="d-page home">
      <p className="d-eyebrow">Demo local · Hackaconce 2026</p>
      <h1 className="home-title">Mira la escena antes de elegir el capítulo.</h1>
      <p className="d-muted home-lede">Abre cada vista en su propia pestaña.</p>
      <ul className="home-links">
        <li>
          <Link className="home-link" href="/tutor">
            <span className="home-link-title">Vista del tutor</span>
            <span className="d-muted">Pide el PIN que aparece en la terminal.</span>
          </Link>
        </li>
        <li>
          <Link className="home-link" href="/tv">
            <span className="home-link-title">Vista TV</span>
            <span className="d-muted">Solo muestra lo que el tutor aprobó.</span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
