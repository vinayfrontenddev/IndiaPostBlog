# India Post Blog — Step 3

This version adds a complete local JSON CMS workflow.

## Admin

- Register first admin: `/signup`
- Login: `/login`
- Dashboard: `/admin`
- Create: `/admin/posts/create`
- Manage: `/admin/posts`
- Edit: `/admin/posts/edit/[id]`

## Public

- Listing: `/posts`
- Individual post: `/posts/[slug]`

## Blog fields

- title
- slug
- featured image URL
- category
- tags
- excerpt
- rich HTML content
- SEO title
- SEO description
- author ID/name
- draft/published status
- timestamps

## Ownership

The authenticated user's `id` is stored as `authorId`. Edit/delete/update APIs require the post's `authorId` to match the logged-in user.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

> This is a JSON-file development CMS. For production, use a real database and a proper object/file storage service for images. Also sanitize user-generated HTML before rendering in production.
