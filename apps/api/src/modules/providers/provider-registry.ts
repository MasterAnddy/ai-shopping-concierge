import type { SiteAdapter } from "@aishop/shared";
import type { Env } from "../../config/env";
import { AmazonMockAdapter } from "./amazon-mock/amazon-mock-adapter";
import { RakutenAdapter } from "./rakuten/rakuten-adapter";
import { YahooAdapter } from "./yahoo/yahoo-adapter";
import { YodobashiDemoAdapter } from "./yodobashi-demo/yodobashi-demo-adapter";

export function createProviderAdapters(env: Env): SiteAdapter[] {
  return [
    new RakutenAdapter(env),
    new YahooAdapter(env),
    new AmazonMockAdapter(),
    new YodobashiDemoAdapter()
  ];
}
