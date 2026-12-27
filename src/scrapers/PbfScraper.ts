import type { Scraper, ScraperInterface } from "../core";

export class PbfScraper implements ScraperInterface {
  private readonly url = "https://pbfcomics.com";

  public async scrape(scraper: Scraper) {
    const feedUrl = String(new URL("/feed/", this.url));
    const feed = scraper.createParser(await scraper.fetch(feedUrl), "text/xml");

    const title = scraper.textContent(feed, "channel > item > title");
    const link = scraper.textContent(feed, "channel > item > link");
    const description = scraper.textContent(feed, "channel > item > description");

    // The description is HTML containing the full size comic
    const img = scraper.createParser(description || "").querySelector("img")?.src;

    return scraper.comic(img, title, link);
  }
}
