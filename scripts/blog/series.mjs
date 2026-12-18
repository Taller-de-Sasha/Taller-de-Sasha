/**
 * Purpose: group posts into series and locate a post inside its series.
 * Responsibilities: `groupSeries` builds one group per series slug with its
 *   posts in reading order (oldest first); `neighbours` gives a post's
 *   position and its previous/next post. Pure functions over parsed posts.
 * Rationale: a series reads in publication order, unlike the index (newest
 *   first). Two spellings of one series slug fail the build instead of
 *   showing two titles for one page.
 */

const byDateThenSlug = (a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug);

export const groupSeries = (posts) => {
  const groups = new Map();
  for (const post of posts) {
    if (!post.series) continue;
    const { slug, title } = post.series;
    const group = groups.get(slug) ?? { slug, title, posts: [] };
    if (group.title !== title) {
      throw new Error(`la serie "${slug}" se escribe de dos formas: "${group.title}" y "${title}" (${post.slug})`);
    }
    group.posts.push(post);
    groups.set(slug, group);
  }
  for (const group of groups.values()) group.posts.sort(byDateThenSlug);
  return groups;
};

export const neighbours = (group, post) => {
  const i = group.posts.indexOf(post);
  return { position: i + 1, total: group.posts.length, prev: group.posts[i - 1], next: group.posts[i + 1] };
};
