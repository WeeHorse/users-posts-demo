import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthVm } from "../vm/useAuthVm";
import { usePostsVm } from "../vm/usePostsVm";
import { Layout } from "./Layout";
import { PostsPage } from "../pages/PostsPage";
import { CreatePostPage } from "../pages/CreatePostPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";

export function App() {
    const auth = useAuthVm();
    const postsVm = usePostsVm(auth.token);

    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout auth={auth} />}>
                    <Route path="/" element={<Navigate to="/posts" replace />} />
                    <Route path="/posts" element={<PostsPage auth={auth} postsVm={postsVm} />} />
                    <Route path="/posts/new" element={<CreatePostPage auth={auth} postsVm={postsVm} />} />
                    <Route path="/login" element={<LoginPage auth={auth} />} />
                    <Route path="/register" element={<RegisterPage auth={auth} />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}