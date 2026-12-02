export interface MediumPost {
  title: string;
  pubDate: string;
  isoDate?: string;
  link: string;
  guid: string;
  author: string;
  thumbnail: string;
  description: string;
  contentHtml?: string;
  categories: string[];
}

export interface FetchMediumOptions {
  cacheBust?: boolean;
}

export const fetchMediumPosts = async (
  options: FetchMediumOptions = {}
): Promise<MediumPost[]> => {
  try {
    const username = '@sowmiyan_s_';
    const rssUrl = options.cacheBust
      ? `https://medium.com/feed/${username}?t=${Date.now()}`
      : `https://medium.com/feed/${username}`;
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

    const response = await fetch(apiUrl, { cache: 'no-store' });
    if (!response.ok) return [];

    const data = await response.json();

    if (data.status === 'ok' && Array.isArray(data.items)) {
      return data.items.map((item: any, idx: number) => {
        const rawContent = item.content || item.description || '';

        // Extract first valid content image (ignoring Medium's 1x1 tracking pixel)
        const imgMatches = [...rawContent.matchAll(/<img[^>]+src="([^">]+)"/g)];
        const validImg = imgMatches.find(
          (m) => !m[1].includes('stat?event=') && !m[1].includes('/1*1.png')
        );
        const thumbnail = item.thumbnail || (validImg ? validImg[1] : '') || '';

        // Strip HTML tags and clean up whitespace & entities
        const plainText = rawContent
          .replace(/<[^>]*>/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        const cleanDescription =
          plainText.slice(0, 180) + (plainText.length > 180 ? '...' : '');

        // Format publication date into human-readable e.g. "Sep 16, 2026"
        let formattedDate = item.pubDate;
        let isoDate = '';
        try {
          const dt = new Date(item.pubDate.replace(' ', 'T'));
          if (!isNaN(dt.getTime())) {
            isoDate = dt.toISOString().slice(0, 10);
            formattedDate = dt.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
          }
        } catch {
          // Keep raw date if parsing fails
        }

        const cleanCategories = (item.categories || ['TECH'])
          .slice(0, 2)
          .map((cat: string) => cat.replace(/-/g, ' ').toUpperCase());

        return {
          title: item.title,
          pubDate: formattedDate,
          isoDate,
          link: item.link,
          guid: item.guid || `post-${idx}`,
          author: item.author || 'Sowmiyan S',
          thumbnail,
          description: cleanDescription,
          contentHtml: rawContent,
          categories: cleanCategories,
        };
      });
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch Medium posts:', error);
    return [];
  }
};
