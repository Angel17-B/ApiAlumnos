import jwt from "jsonwebtoken";
import pool from "../config/database.js";

// Middleware para autenticar solicitudes mediante JWT.
export const autenticarToken = async (req, res, next) => {
  try {
    // Comprobamos que exista el secreto JWT.
    if (!process.env.JWT_SECRET) {
      throw new Error("La configuración JWT no está disponible.");
    }

    // Recuperamos el encabezado Authorization.
    const authorization = req.headers.authorization;

    // Comprobamos que exista y tenga el formato Bearer.
    if (
      typeof authorization !== "string" ||
      !authorization.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        exito: false,
        mensaje: "Se requiere un token de autenticación.",
      });
    }

    // Extraemos el token.
    const token = authorization.slice(7).trim();

    // Comprobamos que el token no esté vacío.
    if (!token) {
      return res.status(401).json({
        exito: false,
        mensaje: "El token no es válido.",
      });
    }

    // Verificamos firma, expiración, algoritmo y datos del JWT.
    const datosToken = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "api-alumnos",
      audience: "api-alumnos-client",
    });

    // Validamos la identidad del usuario.
    if (
      typeof datosToken.sub !== "string" ||
      !/^[1-9]\d*$/.test(datosToken.sub)
    ) {
      return res.status(401).json({
        exito: false,
        mensaje: "El token no contiene una identidad válida.",
      });
    }

    // Validamos el identificador único del token.
    if (
      typeof datosToken.jti !== "string" ||
      datosToken.jti.length === 0 ||
      typeof datosToken.exp !== "number"
    ) {
      return res.status(401).json({
        exito: false,
        mensaje: "El token no contiene información válida.",
      });
    }

    // Comprobamos si el token fue revocado en MySQL.
    const [tokensRevocados] = await pool.execute(
      `SELECT id
       FROM tokens_revocados
       WHERE jti = ?
       LIMIT 1`,
      [datosToken.jti],
    );

    // Si encontramos el token, rechazamos la solicitud.
    if (tokensRevocados.length > 0) {
      return res.status(401).json({
        exito: false,
        mensaje: "La sesión ha finalizado. Inicia sesión nuevamente.",
      });
    }

    // Consultamos el estado y rol actual del usuario.
    const [usuarios] = await pool.execute(
      `SELECT id, rol, activo
       FROM usuarios
       WHERE id = ?
       LIMIT 1`,
      [Number(datosToken.sub)],
    );

    // Comprobamos que el usuario exista y esté activo.
    if (usuarios.length === 0 || !usuarios[0].activo) {
      return res.status(401).json({
        exito: false,
        mensaje: "La cuenta no está disponible.",
      });
    }

    // Recuperamos el usuario actual de MySQL.
    const usuario = usuarios[0];

    // Guardamos la identidad y el rol actual en la solicitud.
    req.usuario = {
      id: usuario.id,
      rol: usuario.rol,
      jti: datosToken.jti,
      exp: datosToken.exp,
    };

    // Permitimos continuar al siguiente middleware o controlador.
    return next();
  } catch (error) {
    // Si el token expiró.
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        exito: false,
        mensaje: "El token ha expirado. Inicia sesión nuevamente.",
      });
    }

    // Si la firma o el contenido del token no son válidos.
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        exito: false,
        mensaje: "El token no es válido.",
      });
    }

    // Registramos el error en el servidor para diagnosticarlo.
    console.error("Error en autenticación:", error);

    // Otros errores internos, incluyendo fallos de MySQL.
    return res.status(500).json({
      exito: false,
      mensaje: "Error al verificar la autenticación.",
    });
  }
};
