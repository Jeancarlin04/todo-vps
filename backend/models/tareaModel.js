const pool = require("../config/database");

const obtenerTodas = async () => {
  const resultado = await pool.query(
    "SELECT * FROM tareas ORDER BY id DESC"
  );

  return resultado.rows;
};

const crear = async (titulo) => {
  const resultado = await pool.query(
    `INSERT INTO tareas (titulo, completada)
     VALUES ($1, false)
     RETURNING *`,
    [titulo]
  );

  return resultado.rows[0];
};

const actualizar = async (id, titulo, completada) => {
  const resultado = await pool.query(
    `UPDATE tareas
     SET titulo = COALESCE($1, titulo),
         completada = COALESCE($2, completada)
     WHERE id = $3
     RETURNING *`,
    [titulo, completada, id]
  );

  return resultado.rows[0];
};

const eliminar = async (id) => {
  const resultado = await pool.query(
    `DELETE FROM tareas
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return resultado.rows[0];
};

module.exports = {
  obtenerTodas,
  crear,
  actualizar,
  eliminar,
};