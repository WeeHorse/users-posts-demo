import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function CreatePostPage({ auth, postsVm }: { auth: any; postsVm: any }) {
    const nav = useNavigate();
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [error, setError] = useState<string | null>(null);

    async function onCreate() {
        setError(null);
        try {
            await postsVm.create(title, body);
            nav("/posts");
        } catch (e: any) {
            setError(e.message || String(e));
        }
    }

    if (!auth.token) {
        return <p style={{ color: "#555" }}>You must be logged in to create posts.</p>;
    }

    return (
        <div>
            <h2>Create post</h2>
            {error && <div style={styles.error}>{error}</div>}

            <input style={styles.input} value={title} onChange={e => setTitle(e.target.value)} placeholder="title" />
            <textarea style={styles.textarea} value={body} onChange={e => setBody(e.target.value)} placeholder="body" />

            <button onClick={onCreate}>Create</button>
        </div>
    );
}

const styles: Record<string, any> = {
    input: { width: "100%", padding: 10, borderRadius: 12, border: "1px solid #ccc", marginTop: 8 },
    textarea: { width: "100%", minHeight: 120, padding: 10, borderRadius: 12, border: "1px solid #ccc", marginTop: 8 },
    error: { background: "#ffe6e6", border: "1px solid #ffb3b3", padding: 10, borderRadius: 12, marginTop: 8 },
};