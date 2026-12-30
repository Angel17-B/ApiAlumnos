// Importamos los métodos del servicio de alumnos.
import * as alumnoService from "../services/alumno.service.js";

// Validamos que el identificador sea un entero positivo.
const validarId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Validamos los datos enviados para crear o actualizar alumnos.
// Validamos los datos de un alumno.
const validarAlumno = ({ nombre, apellidos, correo, edad }) => {
  // Comprobamos los tipos de datos.
  if (
    typeof nombre !== "string" ||
    typeof apellidos !== "string" ||
    typeof correo !== "string" ||
    typeof edad !== "number"
  ) {
    return "Los tipos de datos enviados no son válidos.";
  }

  // Eliminamos espacios innecesarios.
  const nombreLimpio = nombre.trim();
  const apellidosLimpios = apellidos.trim();
  const correoLimpio = correo.trim();

  // Validamos que los campos no estén vacíos.
  if (!nombreLimpio || !apellidosLimpios || !correoLimpio) {
    return "Todos los campos son obligatorios.";
  }

  // Validamos la longitud del nombre.
  if (nombreLimpio.length > 100) {
    return "El nombre no puede superar los 100 caracteres.";
  }

  // Validamos la longitud de los apellidos.
  if (apellidosLimpios.length > 150) {
    return "Los apellidos no pueden superar los 150 caracteres.";
  }

  // Validamos la longitud del correo.
  if (correoLimpio.length > 150) {
    return "El correo no puede superar los 150 caracteres.";
  }

  // Validamos el formato del correo.
  const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!expresionCorreo.test(correoLimpio)) {
    return "El correo electrónico no es válido.";
  }

  // Validamos la edad.
  if (!Number.isInteger(edad) || edad < 1 || edad > 120) {
    return "La edad debe ser un entero entre 1 y 120.";
  }

  // No encontramos errores.
  return null;
};

// GET: obtener todos los alumnos.
export const listarAlumnos = async (req, res) => {
  try {
    // Consultamos los alumnos mediante el servicio.
    const alumnos = await alumnoService.obtenerAlumnos();

    // Respondemos con los registros.
    res.status(200).json({
      exito: true,
      mensaje: "Alumnos consultados correctamente",
      datos: alumnos,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      exito: false,
      mensaje: "Error al consultar los alumnos",
    });
  }
};

// GET: obtener un alumno por ID.
export const consultarAlumno = async (req, res) => {
  try {
    // Validamos el identificador.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        exito: false,
        mensaje: "El identificador no es válido",
      });
    }

    // Buscamos el alumno.
    const alumno = await alumnoService.obtenerAlumnoPorId(
      Number(req.params.id),
    );

    // Comprobamos si existe.
    if (!alumno) {
      return res.status(404).json({
        exito: false,
        mensaje: "Alumno no encontrado",
      });
    }

    // Devolvemos el alumno.
    res.status(200).json({
      exito: true,
      mensaje: "Alumno encontrado",
      datos: alumno,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      exito: false,
      mensaje: "Error al consultar el alumno",
    });
  }
};

// POST: registrar un alumno.
export const registrarAlumno = async (req, res) => {
  try {
    // Validamos los datos recibidos.
    const errorValidacion = validarAlumno(req.body);

    if (errorValidacion) {
      return res.status(400).json({
        exito: false,
        mensaje: errorValidacion,
      });
    }

    // Registramos el alumno.
    const id = await alumnoService.crearAlumno(req.body);

    // Consultamos el registro recién creado.
    const alumno = await alumnoService.obtenerAlumnoPorId(id);

    // Respondemos que se creó correctamente.
    res.status(201).json({
      exito: true,
      mensaje: "Alumno registrado correctamente",
      datos: alumno,
    });
  } catch (error) {
    console.error(error);

    // Detectamos un correo duplicado.
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        exito: false,
        mensaje: "El correo electrónico ya está registrado",
      });
    }

    res.status(500).json({
      exito: false,
      mensaje: "Error al registrar el alumno",
    });
  }
};

// PUT: actualizar un alumno.
export const modificarAlumno = async (req, res) => {
  try {
    // Validamos el identificador.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        exito: false,
        mensaje: "El identificador no es válido",
      });
    }

    // Validamos los datos recibidos.
    const errorValidacion = validarAlumno(req.body);

    if (errorValidacion) {
      return res.status(400).json({
        exito: false,
        mensaje: errorValidacion,
      });
    }

    // Convertimos el identificador a número.
    const id = Number(req.params.id);

    // Comprobamos si existe el alumno.
    const existente = await alumnoService.obtenerAlumnoPorId(id);

    if (!existente) {
      return res.status(404).json({
        exito: false,
        mensaje: "Alumno no encontrado",
      });
    }

    // Actualizamos el registro.
    await alumnoService.actualizarAlumno(id, req.body);

    // Consultamos los datos actualizados.
    const alumno = await alumnoService.obtenerAlumnoPorId(id);

    res.status(200).json({
      exito: true,
      mensaje: "Alumno actualizado correctamente",
      datos: alumno,
    });
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        exito: false,
        mensaje: "El correo electrónico ya está registrado",
      });
    }

    res.status(500).json({
      exito: false,
      mensaje: "Error al actualizar el alumno",
    });
  }
};

// DELETE: eliminar un alumno.
export const borrarAlumno = async (req, res) => {
  try {
    // Validamos el identificador.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        exito: false,
        mensaje: "El identificador no es válido",
      });
    }

    // Convertimos el ID a número.
    const id = Number(req.params.id);

    // Comprobamos que el alumno exista.
    const existente = await alumnoService.obtenerAlumnoPorId(id);

    if (!existente) {
      return res.status(404).json({
        exito: false,
        mensaje: "Alumno no encontrado",
      });
    }

    // Eliminamos el registro.
    await alumnoService.eliminarAlumno(id);

    // Confirmamos la eliminación.
    res.status(200).json({
      exito: true,
      mensaje: "Alumno eliminado correctamente",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      exito: false,
      mensaje: "Error al eliminar el alumno",
    });
  }
};
