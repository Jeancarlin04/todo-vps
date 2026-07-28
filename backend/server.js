require("dotenv").config();

const express = require("express");
const cors = require("cors");

const tareasRoutes = require("./routes/tareasRoutes");
const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 3000;

// Permitir peticiones desde el frontend
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://3.16.91.34",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

// Ruta principal
app.get("/", (req, res) => {
  res.json({
    mensaje: "Servidor backend funcionando correctamente",
  });
});

// Verificar conexión con PostgreSQL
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
    console.error(
      "Error al verificar PostgreSQL:",
      error.message
    );

    res.status(500).json({
      mensaje: "No se pudo conectar con PostgreSQL",
      error: error.message,
    });
  }
});

// Rutas CRUD de tareas
app.use("/api/tareas", tareasRoutes);

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    mensaje: "Ruta no encontrada",
  });
});

// Manejador general de errores
app.use((error, req, res, next) => {
  console.error("Error interno:", error);

  res.status(500).json({
    mensaje: "Error interno del servidor",
    error:
      process.env.NODE_ENV === "development"
        ? error.message
        : undefined,
  });
});

// Iniciar servidor
const iniciarServidor = async () => {
  try {
    await pool.query("SELECT 1");

    console.log("Conectado correctamente a PostgreSQL");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Servidor ejecutándose en http://0.0.0.0:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "No se pudo iniciar el servidor porque PostgreSQL no está disponible:"
    );
    console.error(error.message);

    process.exit(1);
  }
};

iniciarServidor();