
const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = process.env.PORT || 3000;

// Prometheus metrics
const register = new client.Registry();

client.collectDefaultMetrics({ register });

const requests = new client.Counter({
  name: "app_requests_total",
  help: "Total number of application requests",
  registers: [register]
});

app.use(express.json());
app.use(express.static("public"));

// Count application requests
app.use((req, res, next) => {
  requests.inc();
  next();
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    application: "Cats vs Dogs"
  });
});

// Application API
app.post("/choose", (req, res) => {
  const animal = req.body.animal;

  if (!["Cat", "Dog"].includes(animal)) {
    return res.status(400).json({
      message: "Please select Cat or Dog"
    });
  }

  res.json({
    message: `You selected ${animal}!`,
    animal: animal
  });
});

// Prometheus metrics endpoint
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Cats vs Dogs application running on port ${PORT}`);
});
