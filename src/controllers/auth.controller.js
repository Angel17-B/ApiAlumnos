import {
  registrarUsuario,
  iniciarSesion,
  obtenerPerfil,
  revocarToken,
} from "../services/auth.service.js";

// Controlador para registrar usuarios.
export const register = async (req, res, next) => {
  try {
    // Extraemos los datos enviados por el cliente.
    const { nombre, correo, password } = req.body ?? {};

    // Validamos que los campos sean cadenas.
    if (
      typeof nombre !== "string" ||
      typeof correo !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        exito: false,
        mensaje: "Los datos enviados no son válidos.",
      });
    }

    // Validamos que los campos no estén vacíos.
    if (!nombre.trim() || !correo.trim() || !password) {
      return res.status(400).json({
        exito: false,
        mensaje: "Todos los campos son obligatorios.",
      });
    }

    // Validamos la longitud del nombre.
    if (nombre.trim().length > 100) {
      return res.status(400).json({
        exito: false,
        mensaje: "El nombre no puede superar 100 caracteres.",
      });
    }

    // Validamos la longitud y el formato del correo.
    const correoNormalizado = correo.trim().toLowerCase();

    if (
      correoNormalizado.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)
    ) {
      return res.status(400).json({
        exito: false,
        mensaje: "El correo electrónico no es válido.",
      });
    }

    // Establecemos una longitud mínima de contraseña.
    if (password.length < 12 || password.length > 72) {
      return res.status(400).json({
        exito: false,
        mensaje: "La contraseña debe tener entre 12 y 72 bytes ASCII.",
      });
    }

    // Registramos el usuario mediante el servicio.
    const usuario = await registrarUsuario({
      nombre,
      correo: correoNormalizado,
      password,
    });

    // Respondemos con código HTTP 201.
    return res.status(201).json({
      exito: true,
      mensaje: "Usuario registrado correctamente.",
      datos: usuario,
    });
  } catch (error) {
    // Enviamos los errores al middleware centralizado.
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    // Obtenemos las credenciales.
    const { correo, password } = req.body ?? {};

    // Validamos los tipos de datos.
    if (typeof correo !== "string" || typeof password !== "string") {
      return res.status(400).json({
        exito: false,
        mensaje: "Debes proporcionar correo y contraseña.",
      });
    }

    // Validamos que no estén vacíos.
    if (!correo.trim() || !password) {
      return res.status(400).json({
        exito: false,
        mensaje: "Debes proporcionar correo y contraseña.",
      });
    }

    // Evitamos entradas excesivamente largas.
    if (correo.length > 150 || password.length > 72) {
      return res.status(400).json({
        exito: false,
        mensaje: "Las credenciales no tienen un formato válido.",
      });
    }

    // Ejecutamos el inicio de sesión.
    const resultado = await iniciarSesion({
      correo,
      password,
    });

    // Devolvemos el token JWT.
    return res.status(200).json({
      exito: true,
      mensaje: "Inicio de sesión correcto.",
      datos: resultado,
    });
  } catch (error) {
    // Enviamos los errores al middleware centralizado.
    next(error);
  }
};

// Controlador para consultar el perfil del usuario autenticado.
export const profile = async (req, res, next) => {
  try {
    // El ID proviene del JWT validado por el middleware.
    const usuario = await obtenerPerfil(req.usuario.id);

    // Respondemos con los datos públicos del usuario.
    return res.status(200).json({
      exito: true,
      mensaje: "Perfil obtenido correctamente.",
      datos: usuario,
    });
  } catch (error) {
    // Enviamos los errores al middleware centralizado.
    next(error);
  }
};

// Controlador para cerrar la sesión del usuario.
export const logout = async (req, res, next) => {
  try {
    // Revocamos el token utilizado en esta petición.
    await revocarToken(req.usuario.jti, req.usuario.exp);

    return res.status(200).json({
      exito: true,
      mensaje: "Sesión cerrada correctamente.",
    });
  } catch (error) {
    next(error);
  }
};
