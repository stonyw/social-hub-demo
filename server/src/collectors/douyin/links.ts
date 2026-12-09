const URL_PATTERN = /https?:\/\/[^\s"'<>]+/i;
const USER_PATTERN = /douyin\.com\/user\/([\w-]+)/i;

export interface ParsedAccountInput {
  secUid: string | null;
  url: string | null;
  shortLink: string | null;
}

export function parseAccountInput(input: string): ParsedAccountInput {
  const text = input.trim();
  const url = text.match(URL_PATTERN)?.[0] ?? null;
  if (!url) return { secUid: null, url: null, shortLink: null };

  const userMatch = url.match(USER_PATTERN);
  if (userMatch) {
    return { secUid: userMatch[1], url: `https://www.douyin.com/user/${userMatch[1]}`, shortLink: null };
  }
  if (/v\.douyin\.com\//i.test(url)) return { secUid: null, url: null, shortLink: url };
  return { secUid: null, url, shortLink: null };
}

export async function resolveShortLink(shortLink: string): Promise<ParsedAccountInput> {
  try {
    const response = await fetch(shortLink, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' } });
    return parseAccountInput(response.url);
  } catch {
    return { secUid: null, url: null, shortLink };
  }
}

export function videoIdFromUrl(url: string): string | null {
  return url.match(/\/video\/(\d+)/)?.[1] ?? null;
}
