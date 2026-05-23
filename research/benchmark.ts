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

async function callDataApiMock(apiId: string, options: any) {
  // Simulate network delay of 500ms
  return new Promise(resolve =>
    setTimeout(() => resolve({ success: true, apiId, options }), 500)
  );
}

async function runSequential() {
  const start = performance.now();
  const output: Record<string, unknown> = {};

  for (const item of queries) {
    const result = await callDataApiMock("YahooFinance/get_stock_chart", {
      query: item.query,
    });
    output[item.name] = result;
  }
  const end = performance.now();
  return end - start;
}

async function runParallel() {
  const start = performance.now();
  const output: Record<string, unknown> = {};

  const promises = queries.map(async item => {
    const result = await callDataApiMock("YahooFinance/get_stock_chart", {
      query: item.query,
    });
    return { name: item.name, result };
  });

  const results = await Promise.all(promises);
  for (const { name, result } of results) {
    output[name] = result;
  }

  const end = performance.now();
  return end - start;
}

async function main() {
  console.log("Benchmarking Sequential...");
  const seqTime = await runSequential();
  console.log(`Sequential: ${seqTime.toFixed(2)}ms`);

  console.log("Benchmarking Parallel...");
  const parTime = await runParallel();
  console.log(`Parallel: ${parTime.toFixed(2)}ms`);
}

main();
