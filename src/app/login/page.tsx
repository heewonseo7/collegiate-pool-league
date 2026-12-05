import { signInWithGoogle } from "@/features/auth/actions";

export default function LoginPage() {
  return (
    <main>
      <h1>Staff sign in</h1>
      <p>Sign in with your Google account to manage the league.</p>
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value="/" />
        <button type="submit">Sign in with Google</button>
      </form>
    </main>
  );
}
