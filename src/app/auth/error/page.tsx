import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main>
      <h1>Sign-in failed</h1>
      <p>Something went wrong while signing in. Try again.</p>
      <p>
        <Link href="/login">Back to sign in</Link>
      </p>
    </main>
  );
}
