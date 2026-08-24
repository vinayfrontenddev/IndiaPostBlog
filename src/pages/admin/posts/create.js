import { useState } from "react";
import { useRouter } from "next/router";
import { api } from "../../../lib/api";

export default function CreatePost() {
  const router = useRouter();
  const [form, setForm] = useState({ title:"", slug:"", featuredImage:"", category:"General", tags:"", excerpt:"", content:"", seoTitle:"", seoDescription:"" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name, value) => setForm((p) => ({...p, [name]:value}));
  const exec = (command, value=null) => { document.execCommand(command, false, value); };
  const save = async (publish) => {
    setError(""); setSaving(true);
    try {
      const payload = {...form, tags:form.tags.split(",").map(x=>x.trim()).filter(Boolean), publish};
      await api.post("/api/blogs", payload);
      router.push("/admin/posts");
    } catch(e) { setError(e.response?.data?.message || "Could not save post."); }
    finally { setSaving(false); }
  };

  return <main className="min-h-screen p-6">
    <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow">
      <a href="/admin/posts" className="text-red-700">← My Posts</a>
      <h1 className="mt-3 text-3xl font-bold">Create Blog Post</h1>
      {error && <p className="mt-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <input className="rounded border p-3 md:col-span-2" placeholder="Post title *" value={form.title} onChange={e=>set("title",e.target.value)} />
        <input className="rounded border p-3" placeholder="Custom slug (optional)" value={form.slug} onChange={e=>set("slug",e.target.value)} />
        <input className="rounded border p-3" placeholder="Category" value={form.category} onChange={e=>set("category",e.target.value)} />
        <input className="rounded border p-3 md:col-span-2" placeholder="Featured image URL (optional)" value={form.featuredImage} onChange={e=>set("featuredImage",e.target.value)} />
        <input className="rounded border p-3 md:col-span-2" placeholder="Tags: news, india post, technology" value={form.tags} onChange={e=>set("tags",e.target.value)} />
        <textarea className="rounded border p-3 md:col-span-2" rows="3" placeholder="Excerpt" value={form.excerpt} onChange={e=>set("excerpt",e.target.value)} />

        <section className="md:col-span-2">
          <label className="mb-2 block font-semibold">Blog Content *</label>
          <div className="mb-2 flex flex-wrap gap-2 rounded border bg-gray-50 p-2">
            <button type="button" onClick={()=>exec("bold")} className="rounded border px-3 py-1 font-bold">B</button>
            <button type="button" onClick={()=>exec("italic")} className="rounded border px-3 py-1 italic">I</button>
            <button type="button" onClick={()=>exec("underline")} className="rounded border px-3 py-1 underline">U</button>
            <button type="button" onClick={()=>exec("formatBlock","h2")} className="rounded border px-3 py-1">H2</button>
            <button type="button" onClick={()=>exec("insertUnorderedList")} className="rounded border px-3 py-1">• List</button>
            <button type="button" onClick={()=>exec("insertOrderedList")} className="rounded border px-3 py-1">1. List</button>
            <button type="button" onClick={()=>exec("formatBlock","blockquote")} className="rounded border px-3 py-1">Quote</button>
          </div>
          <div id="editor" contentEditable suppressContentEditableWarning onInput={e=>set("content",e.currentTarget.innerHTML)} className="min-h-[320px] rounded border p-4 outline-none" />
        </section>

        <input className="rounded border p-3 md:col-span-2" placeholder="SEO title" value={form.seoTitle} onChange={e=>set("seoTitle",e.target.value)} />
        <textarea className="rounded border p-3 md:col-span-2" rows="3" placeholder="SEO description" value={form.seoDescription} onChange={e=>set("seoDescription",e.target.value)} />
      </div>

      <div className="mt-6 flex gap-3">
        <button disabled={saving} onClick={()=>save(false)} className="rounded border px-5 py-3 font-semibold">Save Draft</button>
        <button disabled={saving} onClick={()=>save(true)} className="rounded bg-red-700 px-5 py-3 font-semibold text-white">Publish</button>
      </div>
    </div>
  </main>;
}