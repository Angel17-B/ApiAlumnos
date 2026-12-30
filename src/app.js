// Importamos Express para construir nuestra API REST.
import express from "express";

// Importamos Helmet para proteger las cabeceras HTTP.
import helmet from "helmet";

// Importamos CORS para controlar las solicitudes externas.
import cors from "cors";

// Importamos el limitador de solicitudes.
import rateLimit from "express-rate-limit";

// Importamos el grupo de conexiones MySQL.
import pool from "./config/database.js";

// Importamos las rutas de alumnos.
import alumnoRoutes from "./routes/alumno.routes.js";

// Creamos una instancia de Express.
const app = express();

// Configuramos Helmet para agregar cabeceras de seguridad.
app.use(helmet());

// Definimos los orígenes autorizados.
const origenesPermitidos = [
  "http://localhost:4200",
  "http://localhost:5173",
  "http://localhost:5174",
];

// Configuramos CORS.
app.use(
  cors({
    // Solo aceptamos solicitudes desde los orígenes autorizados.
    origin: (origin, callback) => {
      // Permitimos solicitudes sin origen, como algunas herramientas.
      if (!origin || origenesPermitidos.includes(origin)) {
        return callback(null, true);
      }

      // Rechazamos los orígenes no autorizados.
      return callback(new Error("Origen no autorizado por CORS"));
    },

    // Métodos HTTP permitidos.
    methods: ["GET", "POST", "PUT", "DELETE"],

    // Cabeceras permitidas.
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Permitimos recibir información en formato JSON.
// Permitimos recibir JSON con un máximo de 10 KB.
app.use(
  express.json({
    limit: "10kb",
  }),
);

// Configuramos el límite de solicitudes.
const limiter = rateLimit({

    // Ventana de tiempo de 15 minutos.
    windowMs: 15 * 60 * 1000,
    // Máximo de 100 solicitudes por IP.
    limit: 100,
    // Enviamos información estándar del límite.
    standardHeaders: "draft-8",
    // Desactivamos las cabeceras antiguas.
    legacyHeaders: false,
    // Mensaje cuando se supera el límite.
    message: {
        exito: false,
        mensaje: "Demasiadas solicitudes. Intenta nuevamente más tarde."
    }

});

// Aplicamos el límite a las rutas de la API.
app.use("/api", limiter);

// Registramos las rutas del módulo de alumnos.
app.use("/api/alumnos", alumnoRoutes);

// Creamos una ruta para comprobar que la API funciona.
app.get("/api/health", (req, res) => {
  // Respondemos con un mensaje JSON.
  res.status(200).json({
    exito: true,
    mensaje: "ApiAlumnos funcionando correctamente",
  });
});

// Endpoint para comprobar la conexión con MySQL.
app.get("/api/health/database", async (req, res) => {
  try {
    // Ejecutamos una consulta sencilla en MySQL.
    const [rows] = await pool.query("SELECT 1 AS conexion");

    // Respondemos que la conexión funciona.
    res.status(200).json({
      exito: true,
      mensaje: "Conexión con MySQL exitosa",
      datos: rows,
    });
  } catch (error) {
    // Registramos el error en la terminal.
    console.error("Error de conexión MySQL:", error.message);

    // Respondemos con un error del servidor.
    res.status(500).json({
      exito: false,
      mensaje: "No fue posible conectar con MySQL",
    });
  }
});

// Middleware centralizado para manejar errores.
app.use((error, req, res, next) => {

    // Registramos el error en la terminal.
    console.error(error);

    // Error por origen CORS no autorizado.
    if (error.message === "Origen no autorizado por CORS") {
        return res.status(403).json({
            exito: false,
            mensaje: "Origen no autorizado"
        });
    }

    // Error por JSON mal formado.
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            exito: false,
            mensaje: "El JSON enviado no tiene un formato válido"
        });
    }

    // Error por exceso de tamaño.
    if (error.status === 413) {
        return res.status(413).json({
            exito: false,
            mensaje: "La solicitud supera el tamaño permitido"
        });
    }

    // Error interno genérico.
    return res.status(500).json({
        exito: false,
        mensaje: "Error interno del servidor"
    });

});

// Exportamos la aplicación para utilizarla en server.js.
export default app;
