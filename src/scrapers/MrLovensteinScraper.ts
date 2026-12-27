import { Comic, type Scraper, type ScraperInterface } from "../core";

type Episode = {
  action?: string;
  datetime: string;
  title: string;
  "show-to"?: string;
};

type Panel = {
  image?: string;
  template?: string;
};

type Page<T> = {
  comics: {
    panels: T[];
  };
};

export class MrLovensteinScraper implements ScraperInterface {
  private readonly url = "https://tinyview.com";
  private readonly cdnUrl = "https://cdn.tinyview.com";

  public async scrape(scraper: Scraper) {
    const index = await this.getPage<Episode>(scraper, new URL("/mrlovenstein/index.json", this.cdnUrl));
    const episode = this.getLatest(index.comics.panels);
    if (!episode?.action) {
      return;
    }

    const episodeUrl = new URL(episode.action, this.cdnUrl);
    const page = await this.getPage<Panel>(scraper, episodeUrl);
    const url = String(new URL(episode.action.replace(/\/index\.json$/, ""), this.url));

    // Panels with template are not freely available: "bonus", "premium".
    // Panels without image are text or separators.
    return page.comics.panels
      .filter(panel => panel.image && !panel.template)
      .map(panel => new Comic(String(new URL(panel.image!, episodeUrl)), episode.title, url));
  }

  /**
   * The index also lists episodes scheduled for the future, skip those.
   */
  private getLatest(episodes: Episode[]) {
    const now = Date.now();

    return episodes
      .filter(episode => episode.action && episode["show-to"] === "everyone" && Date.parse(episode.datetime) <= now)
      .sort((a, b) => Date.parse(b.datetime) - Date.parse(a.datetime))[0];
  }

  private async getPage<T>(scraper: Scraper, url: URL): Promise<Page<T>> {
    return JSON.parse(await scraper.fetch(String(url)));
  }
}
