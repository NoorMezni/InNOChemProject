import { Router, type Request, type Response } from "express";

const router = Router();

const PYTHON_ENGINE_URL = process.env["PYTHON_ENGINE_URL"] ?? "http://localhost:8000";

async function proxyToPython(req: Request, res: Response, path: string) {
  const url = `${PYTHON_ENGINE_URL}${path}`;

  const options: RequestInit = {
    method: req.method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    options.body = JSON.stringify(req.body);
  }

  const upstream = await fetch(url, options);
  const data = await upstream.json();
  res.status(upstream.status).json(data);
}

router.post("/chem/analyze", async (req, res) => {
  await proxyToPython(req, res, "/analyze");
});

router.post("/chem/routes", async (req, res) => {
  await proxyToPython(req, res, "/routes");
});

router.post("/chem/explain", async (req, res) => {
  await proxyToPython(req, res, "/explain");
});

router.post("/chem/validate", async (req, res) => {
  await proxyToPython(req, res, "/validate");
});

router.get("/chem/report/:id", async (req, res) => {
  await proxyToPython(req, res, `/report/${req.params.id}`);
});

router.get("/chem/solvents", async (req, res) => {
  await proxyToPython(req, res, "/solvents");
});

router.get("/chem/health", async (req, res) => {
  await proxyToPython(req, res, "/health");
});

export default router;
