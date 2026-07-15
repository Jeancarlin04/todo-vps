const express = require("express");

const {
  listarTareas,
  crearTarea,
  actualizarTarea,
  eliminarTarea,
} = require("../controllers/tareasController");

const router = express.Router();

router.get("/", listarTareas);
router.post("/", crearTarea);
router.put("/:id", actualizarTarea);
router.delete("/:id", eliminarTarea);

module.exports = router;