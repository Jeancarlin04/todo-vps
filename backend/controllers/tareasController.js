const tareaModel = require("../models/tareaModel");

// LISTAR TODAS LAS TAREAS
const listarTareas = async (req, res) => {
  try {
    const tareas = await tareaModel.obtenerTodas();
    res.json(tareas);
  } catch (error) {
    console.error("Error al listar tareas:", error.message);

    res.status(500).json({
      mensaje: "Error al obtener las tareas",
      error: error.message,
    });
  }
};

// CREAR UNA TAREA
const crearTarea = async (req, res) => {
  try {
    const { titulo } = req.body;

    if (!titulo || titulo.trim() === "") {
      return res.status(400).json({
        mensaje: "El título de la tarea es obligatorio",
      });
    }

    const nuevaTarea = await tareaModel.crear(titulo.trim());

    res.status(201).json(nuevaTarea);
  } catch (error) {
    console.error("Error al crear tarea:", error.message);

    res.status(500).json({
      mensaje: "Error al crear la tarea",
      error: error.message,
    });
  }
};

// ACTUALIZAR UNA TAREA
const actualizarTarea = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { titulo, completada } = req.body;

    if (Number.isNaN(id)) {
      return res.status(400).json({
        mensaje: "El ID de la tarea no es válido",
      });
    }

    if (titulo !== undefined && titulo.trim() === "") {
      return res.status(400).json({
        mensaje: "El título no puede estar vacío",
      });
    }

    const tareaActualizada = await tareaModel.actualizar(
      id,
      titulo !== undefined ? titulo.trim() : null,
      completada !== undefined ? completada : null
    );

    if (!tareaActualizada) {
      return res.status(404).json({
        mensaje: "Tarea no encontrada",
      });
    }

    res.json(tareaActualizada);
  } catch (error) {
    console.error("Error al actualizar tarea:", error.message);

    res.status(500).json({
      mensaje: "Error al actualizar la tarea",
      error: error.message,
    });
  }
};

// ELIMINAR UNA TAREA
const eliminarTarea = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        mensaje: "El ID de la tarea no es válido",
      });
    }

    const tareaEliminada = await tareaModel.eliminar(id);

    if (!tareaEliminada) {
      return res.status(404).json({
        mensaje: "Tarea no encontrada",
      });
    }

    res.json({
      mensaje: "Tarea eliminada correctamente",
      tarea: tareaEliminada,
    });
  } catch (error) {
    console.error("Error al eliminar tarea:", error.message);

    res.status(500).json({
      mensaje: "Error al eliminar la tarea",
      error: error.message,
    });
  }
};

module.exports = {
  listarTareas,
  crearTarea,
  actualizarTarea,
  eliminarTarea,
};