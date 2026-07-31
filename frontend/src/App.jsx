import { useEffect, useMemo, useState } from "react";
import "./App.css";

/*
 * URL de la API.
 *
 * En producción con Caddy se utiliza:
 * /api/tareas
 *
 * Caddy recibe esta solicitud y la envía al backend:
 * 127.0.0.1:3000
 */
const API_URL = (
  import.meta.env.VITE_API_URL || "/api/tareas"
).replace(/\/+$/, "");

/*
 * Función general para realizar peticiones al backend.
 */
const realizarPeticion = async (
  ruta = "",
  opciones = {},
  mensajeError = "Ocurrió un error al comunicarse con el servidor."
) => {
  const configuracion = {
    cache: "no-store",
    ...opciones,
    headers: {
      Accept: "application/json",
      ...(opciones.body
        ? {
            "Content-Type": "application/json",
          }
        : {}),
      ...(opciones.headers || {}),
    },
  };

  let respuesta;

  try {
    respuesta = await fetch(`${API_URL}${ruta}`, configuracion);
  } catch (error) {
    console.error("Error de conexión:", error);

    throw new Error(
      `No fue posible conectarse con el backend mediante ${API_URL}.`
    );
  }

  let datos = null;

  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje ||
        `${mensajeError} Código HTTP: ${respuesta.status}`
    );
  }

  return datos;
};

function App() {
  const [tarea, setTarea] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  /*
   * Obtener todas las tareas.
   */
  const obtenerTareas = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await realizarPeticion(
        "",
        {
          method: "GET",
        },
        "No se pudieron obtener las tareas."
      );

      setTareas(Array.isArray(datos) ? datos : []);
    } catch (errorPeticion) {
      console.error(
        "Error al obtener las tareas:",
        errorPeticion
      );

      setTareas([]);
      setError(errorPeticion.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerTareas();
  }, []);

  /*
   * Crear o actualizar una tarea.
   */
  const guardarTarea = async (evento) => {
    evento.preventDefault();

    const tituloLimpio = tarea.trim();

    if (!tituloLimpio) {
      alert("Escribe una tarea.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      if (editandoId !== null) {
        const tareaActualizada = await realizarPeticion(
          `/${editandoId}`,
          {
            method: "PUT",
            body: JSON.stringify({
              titulo: tituloLimpio,
            }),
          },
          "No se pudo actualizar la tarea."
        );

        setTareas((tareasActuales) =>
          tareasActuales.map((item) =>
            Number(item.id) === Number(editandoId)
              ? tareaActualizada
              : item
          )
        );

        setEditandoId(null);
      } else {
        const nuevaTarea = await realizarPeticion(
          "",
          {
            method: "POST",
            body: JSON.stringify({
              titulo: tituloLimpio,
            }),
          },
          "No se pudo crear la tarea."
        );

        setTareas((tareasActuales) => [
          nuevaTarea,
          ...tareasActuales,
        ]);
      }

      setTarea("");
    } catch (errorPeticion) {
      console.error(
        "Error al guardar la tarea:",
        errorPeticion
      );

      setError(errorPeticion.message);
      alert(errorPeticion.message);
    } finally {
      setGuardando(false);
    }
  };

  /*
   * Preparar una tarea para editar.
   */
  const editarTarea = (item) => {
    setTarea(item.titulo);
    setEditandoId(item.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /*
   * Cancelar edición.
   */
  const cancelarEdicion = () => {
    setTarea("");
    setEditandoId(null);
  };

  /*
   * Eliminar una tarea.
   */
  const eliminarTarea = async (id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de eliminar esta tarea?"
    );

    if (!confirmar) {
      return;
    }

    try {
      setError("");

      await realizarPeticion(
        `/${id}`,
        {
          method: "DELETE",
        },
        "No se pudo eliminar la tarea."
      );

      setTareas((tareasActuales) =>
        tareasActuales.filter(
          (item) => Number(item.id) !== Number(id)
        )
      );

      if (Number(editandoId) === Number(id)) {
        cancelarEdicion();
      }
    } catch (errorPeticion) {
      console.error(
        "Error al eliminar la tarea:",
        errorPeticion
      );

      setError(errorPeticion.message);
      alert(errorPeticion.message);
    }
  };

  /*
   * Cambiar el estado de una tarea.
   */
  const cambiarEstado = async (item) => {
    try {
      setError("");

      const tareaActualizada = await realizarPeticion(
        `/${item.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            completada: !Boolean(item.completada),
          }),
        },
        "No se pudo cambiar el estado de la tarea."
      );

      setTareas((tareasActuales) =>
        tareasActuales.map((tareaActual) =>
          Number(tareaActual.id) === Number(item.id)
            ? tareaActualizada
            : tareaActual
        )
      );
    } catch (errorPeticion) {
      console.error(
        "Error al cambiar el estado:",
        errorPeticion
      );

      setError(errorPeticion.message);
      alert(errorPeticion.message);
    }
  };

  /*
   * Filtrar tareas por título.
   */
  const tareasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return tareas.filter((item) =>
      String(item.titulo || "")
        .toLowerCase()
        .includes(texto)
    );
  }, [tareas, busqueda]);

  const totalTareas = tareas.length;

  const tareasCompletadas = tareas.filter((item) =>
    Boolean(item.completada)
  ).length;

  const porcentaje =
    totalTareas === 0
      ? 0
      : Math.round(
          (tareasCompletadas / totalTareas) * 100
        );

  /*
   * Formatear fecha.
   */
  const formatearFecha = (fecha) => {
    if (!fecha) {
      return "Sin fecha";
    }

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return "Fecha inválida";
    }

    return new Intl.DateTimeFormat("es-EC", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(fechaConvertida);
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icono">✓</div>

          <div>
            <h2>To-Do List</h2>
            <span>Panel personal</span>
          </div>
        </div>

        <nav className="menu">
          <button
            type="button"
            className="menu-item activo"
          >
            <span>⌂</span>
            Inicio
          </button>

          <button type="button" className="menu-item">
            <span>☷</span>
            Tareas
          </button>

          <button type="button" className="menu-item">
            <span>✓</span>
            Completadas
          </button>

          <button type="button" className="menu-item">
            <span>◫</span>
            Estadísticas
          </button>
        </nav>

        <div className="sidebar-divisor" />

        <div className="sidebar-opciones">
          <button type="button" className="menu-item">
            <span>⚙</span>
            Configuración
          </button>
        </div>

        <div className="productividad">
          <div className="productividad-icono">✓</div>

          <p>Productividad</p>

          <strong>{porcentaje}%</strong>

          <span>
            {porcentaje === 100
              ? "¡Excelente trabajo!"
              : "Sigue completando tareas"}
          </span>

          <div className="barra-productividad">
            <div style={{ width: `${porcentaje}%` }} />
          </div>
        </div>
      </aside>

      <section className="contenido-principal">
        <header className="barra-superior">
          <button
            type="button"
            className="boton-menu"
            aria-label="Abrir menú"
          >
            ☰
          </button>

          <div className="usuario">
            <div className="avatar">J</div>

            <div>
              <strong>Jean Carlos</strong>
              <span>Administrador</span>
            </div>
          </div>
        </header>

        <main className="contenido">
          <section className="cabecera-pagina">
            <div>
              <p className="sobre-titulo">
                ADMINISTRACIÓN DE ACTIVIDADES
              </p>

              <h1>Mi lista de tareas</h1>

              <p className="subtitulo">
                Organiza y administra tus actividades de forma
                eficiente.
              </p>
            </div>

            <div className="tarjeta-resumen">
              <div className="resumen-icono">✓</div>

              <div>
                <p>
                  <strong>{tareasCompletadas}</strong> de{" "}
                  <strong>{totalTareas}</strong>
                </p>

                <span>completadas</span>
              </div>

              <div className="barra-resumen">
                <div style={{ width: `${porcentaje}%` }} />
              </div>
            </div>
          </section>

          <section className="tarjeta formulario-tarjeta">
            <div className="titulo-seccion">
              <div>
                <h2>
                  {editandoId !== null
                    ? "Editar tarea"
                    : "Registrar nueva tarea"}
                </h2>

                <p>
                  Agrega una actividad y mantenla organizada.
                </p>
              </div>
            </div>

            <form
              className="formulario"
              onSubmit={guardarTarea}
            >
              <input
                type="text"
                placeholder="Ejemplo: Preparar exposición"
                value={tarea}
                disabled={guardando}
                onChange={(evento) =>
                  setTarea(evento.target.value)
                }
              />

              <button
                type="submit"
                className="boton-principal"
                disabled={guardando}
              >
                <span>
                  {editandoId !== null ? "✓" : "+"}
                </span>

                {guardando
                  ? "Guardando..."
                  : editandoId !== null
                    ? "Guardar cambios"
                    : "Agregar tarea"}
              </button>

              {editandoId !== null && (
                <button
                  type="button"
                  className="boton-cancelar"
                  disabled={guardando}
                  onClick={cancelarEdicion}
                >
                  Cancelar
                </button>
              )}
            </form>
          </section>

          <section className="tarjeta listado-tarjeta">
            <div className="cabecera-listado">
              <div>
                <h2>Mis actividades</h2>

                <span className="cantidad-tareas">
                  {totalTareas} tareas registradas
                </span>
              </div>

              <div className="buscador-contenedor">
                <span>⌕</span>

                <input
                  className="buscador"
                  type="text"
                  placeholder="Buscar tarea..."
                  value={busqueda}
                  onChange={(evento) =>
                    setBusqueda(evento.target.value)
                  }
                />
              </div>
            </div>

            {error && (
              <div className="mensaje-error">
                <div>
                  <strong>Error de conexión</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={obtenerTareas}
                >
                  Reintentar
                </button>
              </div>
            )}

            <div className="lista-tareas">
              {cargando ? (
                <div className="estado-vacio">
                  <div className="loader" />
                  <h3>Cargando tareas...</h3>
                </div>
              ) : tareasFiltradas.length > 0 ? (
                tareasFiltradas.map((item) => (
                  <article
                    className={`tarea ${
                      item.completada
                        ? "tarea-completada"
                        : ""
                    }`}
                    key={item.id}
                  >
                    <div className="lado-tarea">
                      <button
                        type="button"
                        className={`checkbox-personalizado ${
                          item.completada ? "marcado" : ""
                        }`}
                        onClick={() => cambiarEstado(item)}
                        aria-label="Cambiar estado"
                      >
                        {item.completada ? "✓" : ""}
                      </button>

                      <div className="informacion-tarea">
                        <h3>{item.titulo}</h3>

                        <div className="meta-tarea">
                          <span
                            className={`estado ${
                              item.completada
                                ? "completada"
                                : "pendiente"
                            }`}
                          >
                            {item.completada
                              ? "Completada"
                              : "Pendiente"}
                          </span>

                          <span className="fecha">
                            ◷{" "}
                            {formatearFecha(
                              item.fecha_creacion
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="acciones">
                      <button
                        type="button"
                        className="boton-accion editar"
                        onClick={() => editarTarea(item)}
                        title="Editar tarea"
                      >
                        ✎
                      </button>

                      <button
                        type="button"
                        className="boton-accion eliminar"
                        onClick={() =>
                          eliminarTarea(item.id)
                        }
                        title="Eliminar tarea"
                      >
                        🗑
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                !error && (
                  <div className="estado-vacio">
                    <div className="estado-vacio-icono">
                      ✓
                    </div>

                    <h3>No se encontraron tareas</h3>

                    <p>
                      Agrega una tarea nueva o cambia el
                      texto de búsqueda.
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
        </main>

        <footer className="footer">
          <p>
            Aplicación To-Do List · Proyecto de despliegue
            en VPS
          </p>

          <p>
            Desarrollado con <span>♥</span> y React
          </p>
        </footer>
      </section>
    </div>
  );
}

export default App;