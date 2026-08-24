import { getSessionUser, createBlog, getBlogsByAuthor } from "../../../lib/jsonDb";
async function auth(req) {
  const h = req.headers.authorization || "";
  return getSessionUser(h.startsWith("Bearer ") ? h.slice(7) : "");
}
export default async function handler(req, res) {
  const user = await auth(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  if (req.method === "GET") return res.json({ success: true, blogs: await getBlogsByAuthor(user.id) });
  if (req.method === "POST") {
    const b = req.body || {};
    if (!b.title || !b.content) return res.status(400).json({ message: "Title and content are required." });
    const post = await createBlog({ ...b, author: user, publish: b.publish === true });
    return res.status(201).json({ success: true, blog: post });
  }
  return res.status(405).json({ message: "Method not allowed" });
}