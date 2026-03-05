import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export function PostsPage({ auth, postsVm }: { auth: any; postsVm: any }) {
    useEffect(() => {
        postsVm.load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div>
            <h2>Posts</h2>

            {auth.token ? (
                <p><Link to="/posts/new">Create post</Link></p>
            ) : (
                <p style={{ color: "#555" }}>Login to create posts.</p>
            )}

            <button onClick={postsVm.load}>Refresh</button>

            <div style={{ marginTop: 12 }}>
                {postsVm.loading ? (
                    <div style={{ color: "#555" }}>Loading…</div>
                ) : postsVm.posts.length === 0 ? (
                    <div style={{ color: "#555" }}>No posts yet.</div>
                ) : (
                    postsVm.posts.map((p: any) => (
                        <div key={p.id} style={styles.post}>
                            <div style={{ fontWeight: 600 }}>{p.title}</div>
                            <div style={{ color: "#555", fontSize: 14 }}>
                                {p.authorEmail} • {new Date(p.createdAt).toLocaleString()}
                            </div>
                            <div style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>{p.body}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

const styles: Record<string, any> = {
    post: { border: "1px solid #eee", borderRadius: 16, padding: 12, marginTop: 10 },
};