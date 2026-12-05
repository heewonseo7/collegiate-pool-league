import Link from "next/link";

import { signOut } from "@/features/auth/actions";

export default function UnauthorizedPage() {
  return (
    <main>
      <h1>Not authorized</h1>
      <p>Your Google account is signed in, but it is not an admin.</p>
      <p>
        <Link href="/">Back home</Link>
      </p>
      <form action={signOut}>
        <button type="submit">Sign out</button>
      </form>
    </main>
  );
}
