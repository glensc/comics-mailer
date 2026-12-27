import type { Scraper, ScraperInterface } from "../core";

export class StonetossScraper implements ScraperInterface {
  private readonly url = "https://stonetoss.com";

  public async scrape(scraper: Scraper) {
    const feedUrl = String(new URL("/comic/feed/", this.url));
    const document = await scraper.getDocumentFromUrl(feedUrl);
    const item = document.querySelector("rss channel item");

    const imgurl = item?.querySelector("enclosure")?.getAttribute("url") || undefined;
    const title = item?.querySelector("title")?.textContent || undefined;
    // The feed is parsed as HTML, where <link> can't have content:
    // the url ends up in the text node following it.
    const url = item?.querySelector("link")?.nextSibling?.textContent?.trim();

    return scraper.comic(imgurl, title, url);
  }
}
