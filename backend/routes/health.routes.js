import express from 'express';

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    status: "OK",
    api: "Dossier Médical API",
    uptime: process.uptime(),
  });
});

export default router;