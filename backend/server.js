require("dotenv").config();

const express = require("express");
const cors = require("cors");

const tareasRoutes = require("./routes/tareasRoutes");
const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    mensaje: "Servidor backend funcionando correctamente",
  });
});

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
    console.error("Error al verificar PostgreSQL:", error.message);

    res.status(500).json({
      mensaje: "No se pudo conectar con PostgreSQL",
      error: error.message,
    });
  }
});

app.use("/api/tareas", tareasRoutes);

app.use((req, res) => {
  res.status(404).json({
    mensaje: "Ruta no encontrada",
  });
});

app.use((error, req, res, next) => {
  console.error("Error interno:", error);

  res.status(500).json({
    mensaje: "Error interno del servidor",
  });
});

const iniciarServidor = async () => {
  try {
    await pool.query("SELECT 1");

    console.log("Conectado correctamente a PostgreSQL");

    app.listen(PORT, () => {
      console.log(
        `Servidor ejecutándose en http://localhost:${PORT}`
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