import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Collegiate Pool League</h1>
      <p>This site is under construction.</p>
      <p>
        <Link href="/login">Staff sign in</Link>
        {" · "}
        <Link href="/admin">Admin</Link>
      </p>
    </main>
  );
}
