import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:3000/api/tareas`;

function App() {
  const [tarea, setTarea] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const procesarRespuesta = async (respuesta, mensajeError) => {
    let datos = null;

    try {
      datos = await respuesta.json();
    } catch {
      datos = null;
    }

    if (!respuesta.ok) {
      throw new Error(datos?.mensaje || mensajeError);
    }

    return datos;
  };

  const obtenerTareas = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(API_URL);
      const datos = await procesarRespuesta(
        respuesta,
        "No se pudieron obtener las tareas."
      );

      setTareas(Array.isArray(datos) ? datos : []);
    } catch (errorPeticion) {
      console.error("Error al obtener tareas:", errorPeticion);

      setError(
        `No se pudo conectar con el backend en ${API_URL}.`
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerTareas();
  }, []);

  const guardarTarea = async (evento) => {
    evento.preventDefault();

    const tituloLimpio = tarea.trim();

    if (!tituloLimpio) {
      alert("Escribe una tarea.");
      return;
    }

    try {
      setError("");

      if (editandoId !== null) {
        const respuesta = await fetch(`${API_URL}/${editandoId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            titulo: tituloLimpio,
          }),
        });

        const tareaActualizada = await procesarRespuesta(
          respuesta,
          "No se pudo actualizar la tarea."
        );

        setTareas((tareasActuales) =>
          tareasActuales.map((item) =>
            item.id === editandoId ? tareaActualizada : item
          )
        );

        setEditandoId(null);
      } else {
        const respuesta = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            titulo: tituloLimpio,
          }),
        });

        const nuevaTarea = await procesarRespuesta(
          respuesta,
          "No se pudo crear la tarea."
        );

        setTareas((tareasActuales) => [
          nuevaTarea,
          ...tareasActuales,
        ]);
      }

      setTarea("");
    } catch (errorPeticion) {
      console.error("Error al guardar tarea:", errorPeticion);
      alert(errorPeticion.message);
    }
  };

  const editarTarea = (item) => {
    setTarea(item.titulo);
    setEditandoId(item.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelarEdicion = () => {
    setTarea("");
    setEditandoId(null);
  };

  const eliminarTarea = async (id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de eliminar esta tarea?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      await procesarRespuesta(
        respuesta,
        "No se pudo eliminar la tarea."
      );

      setTareas((tareasActuales) =>
        tareasActuales.filter((item) => item.id !== id)
      );

      if (editandoId === id) {
        cancelarEdicion();
      }
    } catch (errorPeticion) {
      console.error("Error al eliminar tarea:", errorPeticion);
      alert(errorPeticion.message);
    }
  };

  const cambiarEstado = async (item) => {
    try {
      const respuesta = await fetch(`${API_URL}/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completada: !item.completada,
        }),
      });

      const tareaActualizada = await procesarRespuesta(
        respuesta,
        "No se pudo cambiar el estado de la tarea."
      );

      setTareas((tareasActuales) =>
        tareasActuales.map((tareaActual) =>
          tareaActual.id === item.id
            ? tareaActualizada
            : tareaActual
        )
      );
    } catch (errorPeticion) {
      console.error(
        "Error al cambiar estado:",
        errorPeticion
      );
      alert(errorPeticion.message);
    }
  };

  const tareasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return tareas.filter((item) =>
      item.titulo.toLowerCase().includes(texto)
    );
  }, [tareas, busqueda]);

  const totalTareas = tareas.length;

  const tareasCompletadas = tareas.filter(
    (item) => item.completada
  ).length;

  const porcentaje =
    totalTareas === 0
      ? 0
      : Math.round(
          (tareasCompletadas / totalTareas) * 100
        );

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
          <button type="button" className="menu-item activo">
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
                onChange={(evento) =>
                  setTarea(evento.target.value)
                }
              />

              <button
                type="submit"
                className="boton-principal"
              >
                <span>{editandoId !== null ? "✓" : "+"}</span>

                {editandoId !== null
                  ? "Guardar cambios"
                  : "Agregar tarea"}
              </button>

              {editandoId !== null && (
                <button
                  type="button"
                  className="boton-cancelar"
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
                            ◷ {formatearFecha(item.fecha_creacion)}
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
                        onClick={() => eliminarTarea(item.id)}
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
                    <div className="estado-vacio-icono">✓</div>

                    <h3>No se encontraron tareas</h3>

                    <p>
                      Agrega una tarea nueva o cambia el texto de
                      búsqueda.
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
        </main>

        <footer className="footer">
          <p>
            Aplicación To-Do List · Proyecto de despliegue en VPS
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