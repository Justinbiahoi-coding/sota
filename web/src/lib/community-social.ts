import type { CommentNode } from "@/lib/api/community"
import { type GuideHighlight, museumGuides } from "@/lib/museum-guides"
import type { MuseumVisit } from "@/lib/museum-visit"

type Slug = MuseumVisit["slug"]

const HELPFUL_KEY = "sota-community-helpful"
const BOOKMARKS_KEY = "sota-community-bookmarks"

export type ThreadFilter = "all" | "discussed" | "saved" | string

export type AvatarTone = {
  bg: string
  fg: string
  border: string
}

/** Muted archival pigments for author monograms, tuned for AA contrast on light paper. */
const AVATAR_PALETTES: readonly AvatarTone[] = [
  { bg: "#f3e6e2", fg: "#7b2f24", border: "#dfc4bc" }, // terracotta
  { bg: "#e6ece0", fg: "#3d552c", border: "#c7d3bc" }, // museum sage
  { bg: "#e2e8f2", fg: "#234273", border: "#c2cee2" }, // archival navy
  { bg: "#f3ebda", fg: "#6e4e18", border: "#dfd0b0" }, // ochre
  { bg: "#ebe6f4", fg: "#4b3b8c", border: "#d1c8e4" }, // muted plum
  { bg: "#e0eeeb", fg: "#215a4f", border: "#bdd6d0" }, // celadon
  { bg: "#eceae6", fg: "#3d3935", border: "#d3cfc8" }, // limestone slate
]

function foldText(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function readIdSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((item): item is string => typeof item === "string"))
  } catch {
    return new Set()
  }
}

function writeIdSet(key: string, ids: Set<string>) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify([...ids]))
  } catch {
    // Storage may be unavailable or full in private browsing modes.
  }
}

function toggleStoredId(key: string, id: string): Set<string> {
  const next = readIdSet(key)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  writeIdSet(key, next)
  return next
}

export function loadHelpfulIds(): Set<string> {
  return readIdSet(HELPFUL_KEY)
}

export function toggleHelpful(id: string): Set<string> {
  return toggleStoredId(HELPFUL_KEY, id)
}

export function loadBookmarkedIds(): Set<string> {
  return readIdSet(BOOKMARKS_KEY)
}

export function toggleBookmark(id: string): Set<string> {
  return toggleStoredId(BOOKMARKS_KEY, id)
}

export function avatarPalette(seed: string): AvatarTone {
  const clean = seed.trim() || "K"
  let hash = 0
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length]
}

const HIGHLIGHT_ALIASES: Record<string, readonly string[]> = {
  "kim cuong hope": ["hope diamond", "kim cuong hope", "vien kim cuong xanh", "hope"],
  "the nation s t rex": ["t rex", "trex", "khung long bao chua", "tyrannosaurus"],
  "voi chau phi o sanh mai vom": ["voi chau phi", "sanh mai vom", "rotunda"],
  "wright flyer": ["wright flyer", "anh em wright"],
  "khoang chi huy columbia": ["columbia", "apollo 11", "khoang chi huy"],
  "spirit of st louis": ["spirit of st louis", "lindbergh"],
  "the star spangled banner": [
    "star spangled banner",
    "la co cua quoc ca",
    "la co quoc ca",
    "la co",
  ],
  "doi giay do cua dorothy": ["ruby slippers", "doi giay do", "dorothy"],
  "ban viet cua thomas jefferson": ["jefferson", "ban viet"],
  "george washington lansdowne": ["washington", "lansdowne", "chan dung washington"],
  "lincoln va tam kinh nut": ["lincoln", "tam kinh nut", "ban in nut"],
  "san trong kogod": ["kogod", "mai kinh", "san trong"],
  "toa nha hinh tru": ["hinh tru", "banh donut", "gordon bunshaft"],
  "san trong va dai phun nuoc": ["san trong", "dai phun nuoc", "hirshhorn courtyard"],
  "nhung nguoi dan thanh calais": ["rodin", "calais", "burghers of calais", "tuong dong"],
  "phong chim cong": ["peacock room", "chim cong"],
  "than sam cua hokusai": ["hokusai", "than sam", "thunder god"],
  "phat vu tru": ["phat vu tru", "cosmic buddha"],
}

function getSearchTerms(highlight: GuideHighlight): string[] {
  const foldedName = foldText(highlight.name)
  const aliases = HIGHLIGHT_ALIASES[foldedName] ?? []
  const terms = [foldedName, ...aliases.map(foldText)].filter((term) => term.length >= 4)
  return [...new Set(terms)]
}

/** Matches a comment against curated highlights of its museum so posts can show an exhibit plate. */
export function matchMuseumHighlight(
  museumSlug: Slug,
  content: string | null
): GuideHighlight | null {
  if (!content) return null
  const haystack = foldText(content)
  if (!haystack) return null
  const highlights = museumGuides[museumSlug]?.highlights ?? []
  for (const highlight of highlights) {
    const terms = getSearchTerms(highlight)
    if (terms.some((term) => haystack.includes(term))) {
      return highlight
    }
  }
  return null
}

function threadContainsQuery(node: CommentNode, query: string): boolean {
  const author = foldText(node.author_display_name ?? "")
  const text = foldText(node.content ?? "")
  if (author.includes(query) || text.includes(query)) return true
  return node.replies.some((reply) => threadContainsQuery(reply, query))
}

/** Filters top-level threads by search text, discussion state, bookmarks, or exhibit keyword. */
export function filterThreads(
  threads: CommentNode[],
  query: string,
  filter: ThreadFilter,
  savedIds: ReadonlySet<string>
): CommentNode[] {
  const normalizedQuery = foldText(query)
  return threads.filter((thread) => {
    if (filter === "discussed" && thread.replies.length === 0) return false
    if (filter === "saved" && !savedIds.has(thread.id)) return false
    if (filter !== "all" && filter !== "discussed" && filter !== "saved") {
      const target = foldText(filter)
      if (target && !threadContainsQuery(thread, target)) return false
    }
    if (normalizedQuery && !threadContainsQuery(thread, normalizedQuery)) return false
    return true
  })
}
