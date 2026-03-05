import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function RegisterPage({ auth }: { auth: any }) {
    const nav = useNavigate();
    const [email, setEmail] = useState("demo@example.com");
    const [password, setPassword] = useState("password123");
    const [error, setError] = useState<string | null>(null);

    async function onRegister() {
        setError(null);
        try {
            await auth.register(email, password);
            nav("/login");
        } catch (e: any) {
            setError(e.message || String(e));
        }
    }

    return (
        <div>
            <h2>Register</h2>
            {error && <div style={styles.error}>{error}</div>}

            <input style={styles.input} value={email} onChange={e => setEmail(e.target.value)} placeholder="email" />
            <input style={styles.input} value={password} onChange={e => setPassword(e.target.value)} placeholder="password" type="password" />

            <button onClick={onRegister}>Register</button>
        </div>
    );
}

const styles: Record<string, any> = {
    input: { width: "100%", padding: 10, borderRadius: 12, border: "1px solid #ccc", marginTop: 8 },
    error: { background: "#ffe6e6", border: "1px solid #ffb3b3", padding: 10, borderRadius: 12, marginTop: 8 },
};