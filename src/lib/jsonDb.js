import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const dir = path.join(process.cwd(), "data");
const files = {
  admins: path.join(dir, "admins.json"),
  sessions: path.join(dir, "sessions.json"),
  blogs: path.join(dir, "blogs.json"),
};

async function read(file, initial = []) {
  await fs.mkdir(dir, { recursive: true });
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    await fs.writeFile(file, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}
async function write(file, value) {
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2), "utf8");
}

export async function findAdminByEmail(email) {
  return (await read(files.admins)).find((a) => a.email === String(email).trim().toLowerCase());
}
export function verifyPassword(password, passwordHash) {
  const [salt, stored] = passwordHash.split(":");
  if (!salt || !stored) return false;
  const actual = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(actual, "hex"), Buffer.from(stored, "hex"));
}
export async function createAdmin({ name, email, password }) {
  const list = await read(files.admins);
  const normalized = email.trim().toLowerCase();
  if (list.some((a) => a.email === normalized)) throw new Error("Admin already exists.");
  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
  const user = { id: crypto.randomUUID(), name: name.trim(), email: normalized, passwordHash, role: "admin", createdAt: new Date().toISOString() };
  list.push(user);
  await write(files.admins, list);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
export async function createSession(data) {
  let list = await read(files.sessions);
  list = list.filter((s) => s.userId !== data.userId);
  list.push({ id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() });
  await write(files.sessions, list);
}
export async function getSessionUser(token) {
  const s = (await read(files.sessions)).find((x) => x.token === token);
  return s ? { id: s.userId, name: s.name, email: s.email } : null;
}
export async function removeSession(token) {
  await write(files.sessions, (await read(files.sessions)).filter((x) => x.token !== token));
}

function makeSlug(title) {
  return String(title).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
}
async function uniqueSlug(title, ignoreId = null) {
  const list = await read(files.blogs);
  const base = makeSlug(title);
  let slug = base, n = 2;
  while (list.some((p) => p.slug === slug && p.id !== ignoreId)) slug = `${base}-${n++}`;
  return slug;
}

export async function createBlog({ title, slug, featuredImage, category, tags, excerpt, content, seoTitle, seoDescription, author, publish }) {
  const list = await read(files.blogs);
  const now = new Date().toISOString();
  let finalSlug = slug?.trim() ? makeSlug(slug) : makeSlug(title);
  const exists = list.some((p) => p.slug === finalSlug);
  if (exists) finalSlug = await uniqueSlug(finalSlug);

  const post = {
    id: crypto.randomUUID(),
    title: title.trim(),
    slug: finalSlug,
    featuredImage: featuredImage || "",
    category: (category || "General").trim(),
    tags: Array.isArray(tags) ? tags.map(String).map((x) => x.trim()).filter(Boolean) : [],
    excerpt: (excerpt || "").trim(),
    content: content.trim(),
    seoTitle: (seoTitle || title).trim(),
    seoDescription: (seoDescription || excerpt || "").trim(),
    authorId: author.id,
    authorName: author.name,
    status: publish ? "published" : "draft",
    createdAt: now,
    updatedAt: now,
    publishedAt: publish ? now : null,
  };
  list.unshift(post);
  await write(files.blogs, list);
  return post;
}
export async function getBlogsByAuthor(authorId) {
  return (await read(files.blogs)).filter((p) => p.authorId === authorId);
}
export async function getPublishedBlogs() {
  return (await read(files.blogs)).filter((p) => p.status === "published");
}
export async function getBlogById(id) {
  return (await read(files.blogs)).find((p) => p.id === id);
}
export async function getBlogBySlug(slug) {
  return (await read(files.blogs)).find((p) => p.slug === slug && p.status === "published");
}
export async function updateBlog(id, authorId, data) {
  const list = await read(files.blogs);
  const index = list.findIndex((p) => p.id === id && p.authorId === authorId);
  if (index < 0) return null;
  const p = list[index];
  p.title = data.title?.trim() || p.title;
  p.slug = await uniqueSlug(data.slug?.trim() || p.slug, id);
  p.featuredImage = data.featuredImage ?? p.featuredImage;
  p.category = data.category?.trim() || p.category;
  p.tags = Array.isArray(data.tags) ? data.tags.map(String).map((x) => x.trim()).filter(Boolean) : p.tags;
  p.excerpt = data.excerpt?.trim() ?? p.excerpt;
  p.content = data.content?.trim() || p.content;
  p.seoTitle = data.seoTitle?.trim() || p.title;
  p.seoDescription = data.seoDescription?.trim() ?? p.seoDescription;
  p.updatedAt = new Date().toISOString();

  if (data.status === "published") {
    p.status = "published";
    p.publishedAt = p.publishedAt || new Date().toISOString();
  }
  if (data.status === "draft") {
    p.status = "draft";
    p.publishedAt = null;
  }
  await write(files.blogs, list);
  return p;
}
export async function deleteBlog(id, authorId) {
  const list = await read(files.blogs);
  const owned = list.some((p) => p.id === id && p.authorId === authorId);
  if (!owned) return false;
  await write(files.blogs, list.filter((p) => !(p.id === id && p.authorId === authorId)));
  return true;
}