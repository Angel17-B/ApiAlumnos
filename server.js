// Importamos dotenv para cargar las variables de entorno.
import "dotenv/config";

// Importamos nuestra aplicación Express.
import app from "./src/app.js";

// Definimos el puerto proporcionado por Render.
const PORT = process.env.PORT || 3000;

// Iniciamos el servidor HTTP.
app.listen(PORT, "0.0.0.0", () => {
  // Mostramos un mensaje cuando el servidor esté funcionando.
  console.log(`ApiAlumnos ejecutándose en el puerto ${PORT}`);
});
