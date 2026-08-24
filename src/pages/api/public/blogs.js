import { getPublishedBlogs } from "../../../lib/jsonDb";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" });
  res.json({ success: true, blogs: await getPublishedBlogs() });
}