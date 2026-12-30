// Importamos el grupo de conexiones MySQL.
import pool from "../config/database.js";

// Consultamos todos los alumnos.
export const obtenerAlumnos = async () => {
  // Ejecutamos la consulta SQL.
  const [rows] = await pool.execute("SELECT * FROM alumnos ORDER BY id DESC");

  // Devolvemos los resultados.
  return rows;
};

// Consultamos un alumno por su identificador.
export const obtenerAlumnoPorId = async (id) => {
  // Utilizamos un parámetro para evitar SQL Injection.
  const [rows] = await pool.execute("SELECT * FROM alumnos WHERE id = ?", [id]);

  // Devolvemos el alumno encontrado o undefined.
  return rows[0];
};

// Registramos un nuevo alumno.
export const crearAlumno = async (alumno) => {
  // Extraemos los datos recibidos.
  const { nombre, apellidos, correo, edad } = alumno;

  // Insertamos el alumno utilizando parámetros.
  const [result] = await pool.execute(
    `INSERT INTO alumnos
        (nombre, apellidos, correo, edad)
        VALUES (?, ?, ?, ?)`,
    [nombre, apellidos, correo, edad],
  );

  // Devolvemos el identificador generado.
  return result.insertId;
};

// Actualizamos un alumno existente.
export const actualizarAlumno = async (id, alumno) => {
  // Extraemos los datos.
  const { nombre, apellidos, correo, edad } = alumno;

  // Actualizamos los datos mediante parámetros.
  const [result] = await pool.execute(
    `UPDATE alumnos
        SET nombre = ?, apellidos = ?, correo = ?, edad = ?
        WHERE id = ?`,
    [nombre, apellidos, correo, edad, id],
  );

  // Devolvemos la cantidad de registros modificados.
  return result.affectedRows;
};

// Eliminamos un alumno.
export const eliminarAlumno = async (id) => {
  // Ejecutamos la eliminación parametrizada.
  const [result] = await pool.execute("DELETE FROM alumnos WHERE id = ?", [id]);

  // Devolvemos la cantidad de registros eliminados.
  return result.affectedRows;
};
