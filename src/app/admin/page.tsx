import Link from "next/link";

export default function AdminHomePage() {
  return (
    <main>
      <h1>Admin home</h1>
      <p>Staff tools for the collegiate pool league.</p>
      <ul>
        <li>
          <Link href="/admin/universities">Universities</Link>
        </li>
      </ul>
    </main>
  );
}
