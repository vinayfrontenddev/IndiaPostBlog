import crypto from "crypto";
import {
  findAdminByEmail,
  verifyPassword,
  createSession,
} from "../../../lib/jsonDb";
export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method not allowed" });
  const { email, password } = req.body || {};
  const a = await findAdminByEmail(email || "");
  if (!a || !verifyPassword(password || "", a.passwordHash))
    return res.status(401).json({ message: "Invalid email or password" });
  const token = crypto.randomBytes(32).toString("hex");
  await createSession({ token, userId: a.id, email: a.email, name: a.name });
  return res.json({
    success: true,
    token,
    user: { id: a.id, name: a.name, email: a.email },
  });
}
