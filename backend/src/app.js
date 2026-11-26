const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();
const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Rota não encontrada." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }
  if (error.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ message: "Este e-mail já está cadastrado." });
  }
  if (error.name === "SequelizeValidationError") {
    return res.status(400).json({ message: "Os dados enviados são inválidos." });
  }
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "O corpo da requisição não contém JSON válido." });
  }
  console.error(error);
  return res.status(500).json({ message: "Erro interno do servidor." });
});

module.exports = app;
