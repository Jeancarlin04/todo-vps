require("dotenv").config();

const express = require("express");
const cors = require("cors");

const tareasRoutes = require("./routes/tareasRoutes");
const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 3000;

// ============================
// CONFIGURACIÓN DE CORS
// ============================
app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// ============================
// RUTA PRINCIPAL
// ============================
app.get("/", (req, res) => {
  res.json({
    mensaje: "Servidor backend funcionando correctamente",
  });
});

// ============================
// VERIFICAR POSTGRESQL
// ============================
app.get("/api/verificar-db", async (req, res) => {
  try {
    const resultado = await pool.query(
      "SELECT NOW() AS fecha_servidor"
    );

    res.json({
      mensaje: "Conexión con PostgreSQL correcta",
      fecha: resultado.rows[0].fecha_servidor,
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      mensaje: "No se pudo conectar con PostgreSQL",
      error: error.message,
    });
  }
});

// ============================
// CRUD
// ============================
app.use("/api/tareas", tareasRoutes);

// ============================
// 404
// ============================
app.use((req, res) => {
  res.status(404).json({
    mensaje: "Ruta no encontrada",
  });
});

// ============================
// ERROR GENERAL
// ============================
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    mensaje: "Error interno del servidor",
  });
});

// ============================
// INICIAR SERVIDOR
// ============================
const iniciarServidor = async () => {
  try {
    await pool.query("SELECT 1");

    console.log("Conectado correctamente a PostgreSQL");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Servidor iniciado en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error("No fue posible iniciar el servidor");
    console.error(error.message);
    process.exit(1);
  }
};

iniciarServidor();