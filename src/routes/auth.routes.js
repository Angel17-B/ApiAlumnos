// Importamos Express.
import { Router } from "express";

// Importamos los controladores de autenticación.
import {
  register,
  login,
  profile,
  logout,
} from "../controllers/auth.controller.js";

// Importamos el middleware JWT.
import { autenticarToken } from "../middleware/auth.middleware.js";

// Creamos el enrutador.
const router = Router();

// Endpoint público para registrar usuarios.
router.post("/register", register);

// Endpoint público para iniciar sesión.
router.post("/login", login);

// Perfil protegido: requiere un JWT válido.
router.get("/profile", autenticarToken, profile);

// Cerrar sesión: requiere un JWT válido.
router.post("/logout", autenticarToken, logout);

// Exportamos las rutas.
export default router;
