// Importamos Express.
import { Router } from "express";

// Importamos las funciones del controlador.
import {
  listarAlumnos,
  consultarAlumno,
  registrarAlumno,
  modificarAlumno,
  borrarAlumno,
} from "../controllers/alumno.controller.js";

// Creamos el enrutador.
const router = Router();

// GET: consultar todos los alumnos.
router.get("/", listarAlumnos);

// GET: consultar un alumno por ID.
router.get("/:id", consultarAlumno);

// POST: registrar un alumno.
router.post("/", registrarAlumno);

// PUT: actualizar un alumno.
router.put("/:id", modificarAlumno);

// DELETE: eliminar un alumno.
router.delete("/:id", borrarAlumno);

// Exportamos las rutas.
export default router;
