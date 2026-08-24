import { createAdmin } from "../../../lib/jsonDb";
export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method not allowed" });
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });
    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    return res
      .status(201)
      .json({
        success: true,
        user: await createAdmin({ name, email, password }),
      });
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
}
