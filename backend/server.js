import "dotenv/config";
import express from "express";
import cors from "cors";
import { generateNameInfo } from "./ai.js";
const app = express();
const port = Number(process.env.PORT || 5000);
const isValidBirthDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store, private");
  next();
});
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "Naam Gyan API" }));
app.post("/api/names/search", async (req, res) => {
  try {
    const clean = String(req.body?.name || "").trim();
    const birthDate = String(req.body?.birthDate || "").trim();
    const birthTime = String(req.body?.birthTime || "").trim();
    const birthPlace = String(req.body?.birthPlace || "").trim();
    const hasBirthDetails = Boolean(birthDate || birthTime || birthPlace);
    if (!clean) return res.status(400).json({ message: "Please enter a name." });
    if (clean.length > 80) return res.status(400).json({ message: "Please enter a shorter name." });
    if (hasBirthDetails && (!birthDate || !birthTime || !birthPlace)) return res.status(400).json({ message: "For Rashi Fal, please enter your birth date, time, and place." });
    if (hasBirthDetails && !isValidBirthDate(birthDate)) return res.status(400).json({ message: "Please enter a valid birth date." });
    if (hasBirthDetails && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(birthTime)) return res.status(400).json({ message: "Please enter a valid birth time." });
    if (hasBirthDetails && birthPlace.length > 120) return res.status(400).json({ message: "Please enter a shorter birthplace." });
    const generated = await generateNameInfo(clean, hasBirthDetails ? { birthDate, birthTime, birthPlace } : undefined);
    return res.json({ source: "ai", name: { name: clean, ...generated } });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to find information right now." });
  }
});
app.listen(port, () => console.log(`Naam Gyan API running on http://localhost:${port}`));
