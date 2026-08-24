import { getBlogBySlug } from "../../../../lib/jsonDb";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" });
  const post = await getBlogBySlug(req.query.slug);
  if (!post) return res.status(404).json({ message: "Post not found." });
  res.json({ success: true, blog: post });
}