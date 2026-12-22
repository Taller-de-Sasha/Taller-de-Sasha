/**
 * Purpose: llms.txt for the blog (blog/llms.txt) and the Markdown copy of
 *   each post (blog/<slug>/index.md) that it links to.
 * Responsibilities: list the posts newest first in the llmstxt.org format
 *   (H1, blockquote summary, H2 section of `- [title](url): notes`).
 * Rationale: the site root /llms.txt is hand-written and static (it must
 *   not go stale with prices or dates); only the post list is generated.
 */

const linkText = (s) => s.replace(/[\\[\]]/g, "\\$&");

const entry = (post, site) => {
  const notes = post.description ? `: ${post.description}` : "";
  return `- [${linkText(post.title)}](${site.url}/blog/${post.slug}/index.md)${notes}`;
};

export const llmsTxt = (posts, site) => `# Blog — Taller de Sasha

> Notas del Taller de oficio con HIA. Cada post tiene una copia en Markdown.

## Posts

${posts.map((p) => entry(p, site)).join("\n")}
`;

export const postMarkdown = (post) => `# ${post.title}\n\n${post.markdown}\n`;
