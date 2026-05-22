/**
 * PostgREST nested selects: when multiple FKs exist between two tables,
 * you must name the constraint (see Supabase “hint” syntax).
 */
export const POST_LIST_EMBED = [
  "*",
  "profiles!posts_author_id_fkey (username, full_name, avatar_url)",
  "categories!posts_category_id_fkey (name, slug)",
].join(", ")

export const POST_DETAIL_EMBED = [
  "*",
  "profiles!posts_author_id_fkey (id, username, full_name, avatar_url, bio)",
  "categories!posts_category_id_fkey (name, slug)",
].join(", ")

/** bookmarks → posts → author + category */
export const BOOKMARK_LIST_EMBED = `
  post_id,
  posts (
    *,
    profiles!posts_author_id_fkey (username, full_name, avatar_url),
    categories!posts_category_id_fkey (name, slug)
  )
`

/** comments → author profile */
export const COMMENT_WITH_AUTHOR = `
  *,
  profiles!comments_author_id_fkey (username, avatar_url)
`
