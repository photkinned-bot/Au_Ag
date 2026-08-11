// Vercel Serverless Function (Node.js runtime)
// Проксі до офіційного API НБУ: обходить можливі обмеження на клієнтські запити
// та додає CORS-заголовок і короткочасне кешування на рівні edge.
// Працює автоматично лише при розгортанні на Vercel — на GitHub Pages ця
// папка ігнорується, і застосунок сам переходить на пряме звернення до bank.gov.ua.

export default async function handler(req, res) {
  const { date } = req.query || {};
  const base = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchangenew?json";
  const url = date ? `${base}&date=${encodeURIComponent(date)}` : base;

  try {
    const upstream = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PreciousMetalsUA/1.0; +https://vercel.com)",
        "Accept": "application/json",
      },
    });

    if (!upstream.ok) {
      res.status(502).json({ error: `NBU upstream HTTP ${upstream.status}` });
      return;
    }

    const data = await upstream.json();
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
    res.status(200).json(data);
  } catch (err) {
    res.status(502).json({ error: String(err && err.message ? err.message : err) });
  }
}
