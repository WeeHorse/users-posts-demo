import { useState } from "react";
import { api } from "../api/client";

export type PostDto = {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  authorEmail: string;
};

export function usePostsVm(token: string | null) {
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await api<PostDto[]>("/api/posts");
      setPosts(r);
    } finally {
      setLoading(false);
    }
  }

  async function create(title: string, body: string) {
    if (!token) throw new Error("Not logged in");
    await api("/api/posts", { method: "POST", body: JSON.stringify({ title, body }) }, token);
    await load();
  }

  return { posts, loading, load, create };
}
