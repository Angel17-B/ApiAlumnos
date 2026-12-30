// Importamos el pool de conexiones de MySQL.
import pool from "../config/database.js";

// Importamos bcrypt para proteger las contraseñas.
import bcrypt from "bcrypt";

// Importamos jsonwebtoken para crear y verificar JWT.
import jwt from "jsonwebtoken";

// Importamos randomUUID para generar identificadores únicos.
import { randomUUID } from "node:crypto";

// Número de rondas de trabajo de bcrypt.
const SALT_ROUNDS = 12;

// --------------------------------------------------
// REGISTRAR USUARIO
// --------------------------------------------------

export const registrarUsuario = async ({ nombre, correo, password }) => {
  // Normalizamos el correo para evitar duplicados por mayúsculas.
  const correoNormalizado = correo.trim().toLowerCase();

  // Comprobamos si el correo ya está registrado.
  const [usuarios] = await pool.execute(
    "SELECT id FROM usuarios WHERE correo = ?",
    [correoNormalizado],
  );

  // Si existe, detenemos el registro.
  if (usuarios.length > 0) {
    const error = new Error("El correo ya está registrado.");
    error.statusCode = 409;
    throw error;
  }

  // Generamos un hash seguro de la contraseña.
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Guardamos el usuario en MySQL.
  // El rol siempre será alumno en el registro público.
  const [resultado] = await pool.execute(
    `INSERT INTO usuarios
            (nombre, correo, password_hash, rol)
         VALUES (?, ?, ?, ?)`,
    [nombre.trim(), correoNormalizado, passwordHash, "alumno"],
  );

  // Devolvemos únicamente información pública.
  return {
    id: resultado.insertId,
    nombre: nombre.trim(),
    correo: correoNormalizado,
    rol: "alumno",
  };
};

// --------------------------------------------------
// INICIAR SESIÓN
// --------------------------------------------------

export const iniciarSesion = async ({ correo, password }) => {
  // Normalizamos el correo electrónico.
  const correoNormalizado = correo.trim().toLowerCase();

  // Buscamos al usuario en MySQL.
  const [usuarios] = await pool.execute(
    `SELECT id, nombre, correo, password_hash, rol, activo
         FROM usuarios
         WHERE correo = ?`,
    [correoNormalizado],
  );

  // Si no existe, rechazamos el acceso.
  if (usuarios.length === 0) {
    const error = new Error("Credenciales incorrectas.");
    error.statusCode = 401;
    throw error;
  }

  // Recuperamos los datos del usuario.
  const usuario = usuarios[0];

  // Comprobamos que la cuenta esté activa.
  if (!usuario.activo) {
    const error = new Error("Credenciales incorrectas.");
    error.statusCode = 401;
    throw error;
  }

  // Comparamos la contraseña recibida con el hash guardado.
  const passwordCorrecta = await bcrypt.compare(
    password,
    usuario.password_hash,
  );

  // Si la contraseña no coincide, rechazamos el acceso.
  if (!passwordCorrecta) {
    const error = new Error("Credenciales incorrectas.");
    error.statusCode = 401;
    throw error;
  }

  // Comprobamos que exista el secreto JWT.
  if (!process.env.JWT_SECRET) {
    throw new Error("La configuración JWT no está disponible.");
  }

  // Generamos un identificador único para ESTE inicio de sesión.
  const identificadorToken = randomUUID();

  // Generamos el token JWT.
  const token = jwt.sign({ rol: usuario.rol }, process.env.JWT_SECRET, {
    subject: String(usuario.id),
    jwtid: identificadorToken,
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    algorithm: "HS256",
    issuer: "api-alumnos",
    audience: "api-alumnos-client",
  });

  // Devolvemos el token y los datos públicos.
  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    },
  };
};

// --------------------------------------------------
// OBTENER PERFIL
// --------------------------------------------------

export const obtenerPerfil = async (idUsuario) => {
  // Buscamos al usuario por su identificador.
  const [usuarios] = await pool.execute(
    `SELECT id, nombre, correo, rol, activo, fecha_creacion
         FROM usuarios
         WHERE id = ?`,
    [idUsuario],
  );

  // Si el usuario no existe o está desactivado, rechazamos el acceso.
  if (usuarios.length === 0 || !usuarios[0].activo) {
    const error = new Error("La cuenta no está disponible.");
    error.statusCode = 401;
    throw error;
  }

  // Devolvemos únicamente información pública.
  return {
    id: usuarios[0].id,
    nombre: usuarios[0].nombre,
    correo: usuarios[0].correo,
    rol: usuarios[0].rol,
    fechaCreacion: usuarios[0].fecha_creacion,
  };
};

// --------------------------------------------------
// CERRAR SESIÓN / REVOCAR TOKEN
// --------------------------------------------------

export const revocarToken = async (jti, expiracion) => {
  // Comprobamos que recibimos los datos necesarios.
  if (
    typeof jti !== "string" ||
    typeof expiracion !== "number" ||
    !Number.isFinite(expiracion)
  ) {
    const error = new Error("Los datos del token no son válidos.");
    error.statusCode = 400;
    throw error;
  }

  // Convertimos la fecha Unix a formato de fecha JavaScript.
  const fechaExpiracion = new Date(expiracion * 1000);

  // Guardamos el identificador del token en MySQL.
  await pool.execute(
    `INSERT INTO tokens_revocados (jti, fecha_expiracion)
         VALUES (?, ?)`,
    [jti, fechaExpiracion],
  );
};
