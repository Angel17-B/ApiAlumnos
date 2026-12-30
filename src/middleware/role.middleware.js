// Middleware para autorizar uno o varios roles.
export const autorizarRoles = (...rolesPermitidos) => {
  // Devolvemos el middleware que ejecutará Express.
  return (req, res, next) => {
    // Comprobamos que el usuario esté autenticado.
    if (!req.usuario) {
      return res.status(401).json({
        exito: false,
        mensaje: "Debes iniciar sesión.",
      });
    }

    // Comprobamos que el rol del usuario esté permitido.
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        exito: false,
        mensaje: "No tienes permisos para realizar esta operación.",
      });
    }

    // Si el rol está autorizado, continuamos.
    next();
  };
};
