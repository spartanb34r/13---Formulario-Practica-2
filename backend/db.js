const mysql = require('mysql2');

// Configuración de la conexión a MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',           // Usuario por defecto de XAMPP
    password: '',           // Sin contraseña por defecto en XAMPP
    database: 'formulario',
    port: 3306
});

// Conectar a la base de datos
connection.connect((err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err);
        return;
    }
    console.log('✅ Conectado a MySQL exitosamente');
});

module.exports = connection;