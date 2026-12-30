// Importamos Express.
import { Router } from "express";

// Importamos las funciones reales del controlador.
import {
  listarAlumnos,
  consultarAlumno,
  registrarAlumno,
  modificarAlumno,
  borrarAlumno,
} from "../controllers/alumno.controller.js";

// Importamos el middleware JWT.
import { autenticarToken } from "../middleware/auth.middleware.js";

// Importamos el middleware de autorización por roles.
import { autorizarRoles } from "../middleware/role.middleware.js";

// Creamos el enrutador.
const router = Router();

// Primero exigimos autenticación para todas las rutas.
router.use(autenticarToken);

// Consultar todos los alumnos: admin y alumno.
router.get("/", autorizarRoles("admin", "alumno"), listarAlumnos);

// Consultar un alumno por ID: admin y alumno.
router.get("/:id", autorizarRoles("admin", "alumno"), consultarAlumno);

// Registrar alumnos: solamente admin.
router.post("/", autorizarRoles("admin"), registrarAlumno);

// Actualizar alumnos: solamente admin.
router.put("/:id", autorizarRoles("admin"), modificarAlumno);

// Eliminar alumnos: solamente admin.
router.delete("/:id", autorizarRoles("admin"), borrarAlumno);

// Exportamos el enrutador.
export default router;
