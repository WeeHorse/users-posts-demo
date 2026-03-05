import { Link, Outlet } from "react-router-dom";

export function Layout({ auth }: { auth: any }) {
    return (
        <div style={styles.page}>
            <div style={styles.topbar}>
                <Link to="/posts">Posts</Link>

                <div>
                    {auth.token ? (
                        <button onClick={auth.logout}>Logout</button>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <span style={styles.sep}> | </span>
                            <Link to="/register">Register</Link>
                        </>
                    )}
                </div>
            </div>

            <hr />
            <Outlet />
        </div>
    );
}

const styles: Record<string, any> = {
    page: { fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "2rem auto", padding: "0 1rem" },
    topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
    sep: { color: "#666", padding: "0 6px" },
};