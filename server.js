
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "RZD TRACK API"
  });
});

app.get("/api/search", async (req, res) => {
  try {
    const { from, to, date } = req.query;
    const apiKey = process.env.YANDEX_RASP_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API key is not configured"
      });
    }

    if (!from || !to) {
      return res.status(400).json({
        error: "Specify departure and arrival station codes"
      });
    }

    const url = new URL(
      "https://api.rasp.yandex.net/v3.0/search/"
    );

    url.searchParams.set("apikey", apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("from", from);
    url.searchParams.set("to", to);
    url.searchParams.set("transport_types", "train");

    if (date) {
      url.searchParams.set("date", date);
    }

    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Yandex API error",
        details: data
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: "Server error",
      message: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RZD TRACK API running on port ${PORT}`);
});
