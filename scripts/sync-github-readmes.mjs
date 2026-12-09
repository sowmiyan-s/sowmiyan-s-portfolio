import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const GITHUB_USER = 'sowmiyan-s';
const CATALOG_PATH = path.join(ROOT, 'src/data/projectsCatalog.json');
const OUT_PATH = path.join(ROOT, 'src/data/projectReadmes.json');

function resolveGitHubRelativeUrl(rawUrl, repoName, branch, isImage) {
  const url = rawUrl.trim();
  if (!url || /^(https?:|mailto:|tel:|data:|#)/i.test(url)) {
    // Also convert github.com/.../blob/... image URLs to raw.githubusercontent.com
    if (isImage) {
      const blobMatch = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^?#]+)/i);
      if (blobMatch) {
        return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
      }
      if (/^https?:\/\/github\.com\/[^/]+\/[^/]+\/raw\//i.test(url)) {
        return url.replace('https://github.com/', 'https://raw.githubusercontent.com/').replace('/raw/', '/');
      }
    }
    return url;
  }

  const cleanRel = url.replace(/^\.?\//, '');
  if (isImage) {
    return `https://raw.githubusercontent.com/${GITHUB_USER}/${repoName}/${branch}/${cleanRel}`;
  }
  return `https://github.com/${GITHUB_USER}/${repoName}/blob/${branch}/${cleanRel}`;
}

export function rewriteGitHubReadme(markdown, repoName, branch = 'main') {
  if (!markdown) return '';
  const codeBlocks = [];
  let masked = markdown.replace(/```[\s\S]*?```/g, (block) => {
    const token = `__CODE_BLOCK_${codeBlocks.length}__`;
    codeBlocks.push(block);
    return token;
  });

  // Markdown images: ![alt](url "title")
  masked = masked.replace(/!\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (full, alt, url, title = '') => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, true);
    return `![${alt}](${resolved}${title})`;
  });

  // Markdown links: [text](url "title") (negative lookbehind for !)
  masked = masked.replace(/(?<!!)\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (full, text, url, title = '') => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, false);
    return `[${text}](${resolved}${title})`;
  });

  // HTML <img src="..."> and <source srcset="...">
  masked = masked.replace(/(<img\b[^>]*?\bsrc=["'])([^"']+)(["'][^>]*>)/gi, (full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, true);
    return `${pre}${resolved}${post}`;
  });
  masked = masked.replace(/(<source\b[^>]*?\bsrcset=["'])([^"']+)(["'][^>]*>)/gi, (full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, true);
    return `${pre}${resolved}${post}`;
  });

  // HTML <a href="...">
  masked = masked.replace(/(<a\b[^>]*?\bhref=["'])([^"']+)(["'][^>]*>)/gi, (full, pre, url, post) => {
    const resolved = resolveGitHubRelativeUrl(url, repoName, branch, false);
    return `${pre}${resolved}${post}`;
  });

  return masked.replace(/__CODE_BLOCK_(\d+)__/g, (_, idx) => codeBlocks[Number(idx)]);
}

async function fetchRepoReadme(repoName, preferredBranch = 'main') {
  const branches = [...new Set([preferredBranch, 'main', 'master'])];
  const filenames = ['README.md', 'readme.md'];

  for (const branch of branches) {
    for (const filename of filenames) {
      const url = `https://raw.githubusercontent.com/${GITHUB_USER}/${repoName}/${branch}/${filename}`;
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'sowmiyan-portfolio-sync/1.0' } });
        if (res.ok) {
          const raw = await res.text();
          return {
            branch,
            markdown: rewriteGitHubReadme(raw, repoName, branch),
          };
        }
      } catch {
        // try next candidate
      }
    }
  }
  return null;
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const readmes = {};

  for (const project of catalog.projects) {
    const result = await fetchRepoReadme(project.repoName, project.defaultBranch || 'main');
    if (result) {
      readmes[project.id] = result;
      console.log(`Synced README: ${project.id} (${project.repoName}@${result.branch}, ${result.markdown.length} chars)`);
    } else {
      console.log(`No README found for ${project.id} (${project.repoName})`);
    }
  }

  fs.writeFileSync(
    OUT_PATH,
    JSON.stringify({ syncedAt: new Date().toISOString().slice(0, 10), readmes }, null, 2),
    'utf8'
  );
  console.log(`Saved ${Object.keys(readmes).length} project READMEs to src/data/projectReadmes.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
