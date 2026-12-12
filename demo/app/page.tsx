import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: 32, fontSize: 20 }}>
      <h1>Diip · demo local</h1>
      <p>Abre cada vista en su propia pestaña.</p>
      <ul>
        <li><Link href="/tutor">Vista del tutor</Link> (pide el PIN que muestra la terminal)</li>
        <li><Link href="/tv">Vista TV</Link></li>
      </ul>
    </main>
  );
}
