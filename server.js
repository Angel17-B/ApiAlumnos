// Importamos dotenv para cargar las variables de entorno.
import "dotenv/config";

// Importamos nuestra aplicación Express.
import app from "./src/app.js";

// Definimos el puerto del servidor.
const PORT = process.env.PORT || 3000;

// Iniciamos el servidor HTTP.
app.listen(PORT, () => {

    // Mostramos un mensaje cuando el servidor esté funcionando.
    console.log(`ApiAlumnos ejecutándose en http://localhost:${PORT}`);

});
