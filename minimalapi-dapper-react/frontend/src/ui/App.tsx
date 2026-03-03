import { useEffect, useState } from "react";
import { useAuthVm } from "../vm/useAuthVm";
import { usePostsVm } from "../vm/usePostsVm";

export function App() {
  const auth = useAuthVm();
  const postsVm = usePostsVm(auth.token);

  useEffect(() => {
    postsVm.load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={styles.page}>
      <h2 style={{ margin: 0 }}>Users & Posts</h2>
      <p style={styles.muted}>Minimal API (thin use-cases) + React (MVVM-ish hooks)</p>

      <section style={styles.card}>
        <h3 style={styles.h3}>Auth</h3>
        <AuthPanel auth={auth} />
      </section>

      <section style={styles.card}>
        <h3 style={styles.h3}>Posts</h3>
        <PostPanel authToken={auth.token} postsVm={postsVm} />
      </section>

      <footer style={styles.footer}>
        <span style={styles.muted}>
          Demo token: <code>Authorization: User &lt;guid&gt;</code>
        </span>
      </footer>
    </div>
  );
}

function AuthPanel({ auth }: { auth: any }) {
  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setError(null);
    try { await fn(); } catch (e: any) { setError(e.message || String(e)); }
  }

  return (
    <div>
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.row}>
        <input style={styles.input} value={email} onChange={e => setEmail(e.target.value)} placeholder="email" />
        <input style={styles.input} value={password} onChange={e => setPassword(e.target.value)} placeholder="password" type="password" />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={() => run(() => auth.register(email, password))}>Register</button>
        <button onClick={() => run(() => auth.login(email, password))}>Login</button>
        <button onClick={() => run(() => auth.logout())} disabled={!auth.token}>Logout</button>
      </div>

      <div style={styles.muted}>
        Status: {auth.token ? `Logged in as ${auth.email}` : "Anonymous"}
      </div>
    </div>
  );
}

function PostPanel({ authToken, postsVm }: { authToken: string | null; postsVm: any }) {
  const [title, setTitle] = useState("Hello");
  const [body, setBody] = useState("This is a post.");
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setError(null);
    try { await fn(); } catch (e: any) { setError(e.message || String(e)); }
  }

  return (
    <div>
      {error && <div style={styles.error}>{error}</div>}

      <input style={{ ...styles.input, marginTop: 8 }} value={title} onChange={e => setTitle(e.target.value)} placeholder="title" />
      <textarea style={styles.textarea} value={body} onChange={e => setBody(e.target.value)} placeholder="body" />

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={() => run(() => postsVm.create(title, body))} disabled={!authToken}>
          Create Post
        </button>
        <button onClick={() => run(() => postsVm.load())}>
          Refresh
        </button>
      </div>

      {!authToken && <div style={styles.muted}>Login to create posts.</div>}

      <div style={{ marginTop: 12 }}>
        {postsVm.loading ? (
          <div style={styles.muted}>Loading…</div>
        ) : postsVm.posts.length === 0 ? (
          <div style={styles.muted}>No posts yet.</div>
        ) : (
          postsVm.posts.map((p: any) => (
            <div key={p.id} style={styles.post}>
              <div style={{ fontWeight: 600 }}>{p.title}</div>
              <div style={styles.muted}>{p.authorEmail} • {new Date(p.createdAt).toLocaleString()}</div>
              <div style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>{p.body}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles: Record<string, any> = {
  page: { fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "2rem auto", padding: "0 1rem" },
  card: { border: "1px solid #ddd", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 0 rgba(0,0,0,.03)" },
  row: { display: "flex", gap: 8, marginTop: 8 },
  input: { flex: 1, padding: 10, borderRadius: 12, border: "1px solid #ccc" },
  textarea: { width: "100%", minHeight: 110, padding: 10, borderRadius: 12, border: "1px solid #ccc", marginTop: 8 },
  h3: { margin: 0 },
  muted: { color: "#555", fontSize: 14, marginTop: 8 },
  error: { background: "#ffe6e6", border: "1px solid #ffb3b3", padding: 10, borderRadius: 12, marginTop: 8 },
  post: { border: "1px solid #eee", borderRadius: 16, padding: 12, marginTop: 10 },
  footer: { marginTop: 18 }
};
