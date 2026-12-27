import { HttpClient, Scraper } from "../../src/core";
import { PbfScraper } from "../../src/scrapers/PbfScraper";

const test = async () => {
  const scraper = new Scraper(HttpClient.create());
  const comic = new PbfScraper();
  const result = await comic.scrape(scraper);

  console.log(result);
};

test()
  .catch(e => {
    console.error(e.message);
  });
