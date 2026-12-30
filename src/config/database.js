// Importamos mysql2 para trabajar con MySQL.
import mysql from "mysql2/promise";

// Importamos dotenv para leer las variables de entorno.
import "dotenv/config";

// Creamos un grupo de conexiones a MySQL.
const pool = mysql.createPool({
  // Dirección del servidor MySQL.
  host: process.env.DB_HOST,

  // Puerto predeterminado de MySQL.
  port: Number(process.env.DB_PORT || 3306),

  // Usuario de MySQL.
  user: process.env.DB_USER,

  // Contraseña de MySQL.
  password: process.env.DB_PASSWORD,

  // Nombre de la base de datos.
  database: process.env.DB_NAME,

  // Número máximo de conexiones simultáneas.
  waitForConnections: true,
  connectionLimit: 10,

  // Cantidad máxima de solicitudes en espera.
  queueLimit: 0,
});

// Exportamos el grupo de conexiones.
export default pool;
