import { getSessionUser, getBlogById, updateBlog, deleteBlog } from "../../../lib/jsonDb";
export default async function handler(req, res) {
  const h = req.headers.authorization || "";
  const user = await getSessionUser(h.startsWith("Bearer ") ? h.slice(7) : "");
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const post = await getBlogById(req.query.id);
  if (!post || post.authorId !== user.id) return res.status(404).json({ message: "Post not found." });
  if (req.method === "PUT") return res.json({ success: true, blog: await updateBlog(post.id, user.id, req.body || {}) });
  if (req.method === "DELETE") { await deleteBlog(post.id, user.id); return res.json({ success: true }); }
  return res.status(405).json({ message: "Method not allowed" });
}