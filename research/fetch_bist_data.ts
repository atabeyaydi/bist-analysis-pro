import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { callDataApi } from "../server/_core/dataApi";

async function main() {
  const queries = [
    {
      name: "bist100_1y_1d",
      query: {
        symbol: "XU100.IS",
        region: "TR",
        interval: "1d",
        range: "1y",
        includeAdjustedClose: "true",
        events: "div,split",
      },
    },
    {
      name: "bist100_5d_60m",
      query: {
        symbol: "XU100.IS",
        region: "TR",
        interval: "60m",
        range: "5d",
        includeAdjustedClose: "true",
        events: "div,split",
      },
    },
    {
      name: "bist100_1mo_1d",
      query: {
        symbol: "XU100.IS",
        region: "TR",
        interval: "1d",
        range: "1mo",
        includeAdjustedClose: "true",
        events: "div,split",
      },
    },
  ];

  const output: Record<string, unknown> = {};

  for (const item of queries) {
    const result = await callDataApi("YahooFinance/get_stock_chart", {
      query: item.query,
    });
    output[item.name] = result;
  }

  const outputPath = resolve(
    "/home/ubuntu/bist-analysis-pro/research/bist_yahoo_chart_data.json"
  );
  writeFileSync(outputPath, JSON.stringify(output, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
