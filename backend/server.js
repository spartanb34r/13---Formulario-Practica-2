const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('../frontend')); // Servir archivos HTML

// ========== RUTAS DE USUARIOS (tabla 'login') ==========
// CONTRASEÑAS EN TEXTO PLANO - SIN ENCRIPTADO

// Registrar usuario
app.post('/api/registro', (req, res) => {
    const { usuario, password } = req.body;
    
    if (!usuario || !password) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    
    // Verificar si el usuario ya existe
    db.query('SELECT * FROM login WHERE usuario = ?', [usuario], (err, results) => {
        if (err) {
            console.error('Error al buscar usuario:', err);
            return res.status(500).json({ error: 'Error en el servidor' });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ error: 'El usuario ya existe' });
        }
        
        // Guardar contraseña en texto plano (sin encriptar)
        db.query('INSERT INTO login (usuario, contrasena) VALUES (?, ?)', 
            [usuario, password], 
            (err, result) => {
                if (err) {
                    console.error('Error al registrar usuario:', err);
                    return res.status(500).json({ error: 'Error al registrar usuario' });
                }
                console.log('✅ Usuario registrado:', usuario);
                res.json({ 
                    success: true, 
                    message: 'Usuario registrado exitosamente'
                });
            }
        );
    });
});

// Login - Comparación directa de contraseñas
app.post('/api/login', (req, res) => {
    const { usuario, password } = req.body;
    
    if (!usuario || !password) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    
    // Buscar usuario con contraseña exacta
    db.query('SELECT * FROM login WHERE usuario = ? AND contrasena = ?', 
        [usuario, password], 
        (err, results) => {
            if (err) {
                console.error('Error al hacer login:', err);
                return res.status(500).json({ error: 'Error en el servidor' });
            }
            
            if (results.length === 0) {
                console.log('❌ Login fallido para usuario:', usuario);
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
            }
            
            console.log('✅ Login exitoso:', usuario);
            res.json({ 
                success: true, 
                message: 'Login exitoso',
                usuario: results[0].usuario 
            });
        }
    );
});

// ========== RUTAS DE MASCOTAS (tabla 'datos') ==========

// Obtener todas las mascotas
app.get('/api/mascotas', (req, res) => {
    db.query('SELECT * FROM datos ORDER BY nombre ASC', 
        (err, results) => {
            if (err) {
                console.error('Error al obtener mascotas:', err);
                return res.status(500).json({ error: 'Error al obtener mascotas' });
            }
            console.log(`📋 Mascotas obtenidas: ${results.length}`);
            res.json(results);
        }
    );
});

// Obtener detalle de una mascota por nombre
app.get('/api/mascotas/:nombre', (req, res) => {
    const { nombre } = req.params;
    
    db.query('SELECT * FROM datos WHERE nombre = ?', [nombre], (err, results) => {
        if (err) {
            console.error('Error al obtener mascota:', err);
            return res.status(500).json({ error: 'Error al obtener mascota' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Mascota no encontrada' });
        }
        
        res.json(results[0]);
    });
});

// Registrar nueva mascota
app.post('/api/mascotas', (req, res) => {
    const { nombre, edad, tamano, sexo, raza, historia, est_salud } = req.body;
    
    if (!nombre || !edad || !sexo || !raza) {
        return res.status(400).json({ error: 'Los campos nombre, edad, sexo y raza son requeridos' });
    }
    
    const query = `INSERT INTO datos (nombre, edad, tamano, sexo, raza, historia, est_salud) 
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(query, 
        [nombre, edad, tamano || null, sexo, raza, historia || null, est_salud || null], 
        (err, result) => {
            if (err) {
                console.error('Error al registrar mascota:', err);
                return res.status(500).json({ error: 'Error al registrar mascota' });
            }
            console.log('✅ Mascota registrada:', nombre);
            res.json({ 
                success: true, 
                message: 'Mascota registrada exitosamente'
            });
        }
    );
});

// Eliminar mascota por nombre
app.delete('/api/mascotas/:nombre', (req, res) => {
    const { nombre } = req.params;
    
    db.query('DELETE FROM datos WHERE nombre = ?', [nombre], (err, result) => {
        if (err) {
            console.error('Error al eliminar mascota:', err);
            return res.status(500).json({ error: 'Error al eliminar mascota' });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Mascota no encontrada' });
        }
        
        console.log('🗑️ Mascota eliminada:', nombre);
        res.json({ 
            success: true, 
            message: 'Mascota eliminada exitosamente' 
        });
    });
});

// Actualizar mascota
app.put('/api/mascotas/:nombre', (req, res) => {
    const { nombre } = req.params;
    const { edad, tamano, sexo, raza, historia, est_salud } = req.body;
    
    const query = `UPDATE datos 
                   SET edad = ?, tamano = ?, sexo = ?, raza = ?, historia = ?, est_salud = ?
                   WHERE nombre = ?`;
    
    db.query(query, 
        [edad, tamano, sexo, raza, historia, est_salud, nombre], 
        (err, result) => {
            if (err) {
                console.error('Error al actualizar mascota:', err);
                return res.status(500).json({ error: 'Error al actualizar mascota' });
            }
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Mascota no encontrada' });
            }
            
            console.log('✏️ Mascota actualizada:', nombre);
            res.json({ 
                success: true, 
                message: 'Mascota actualizada exitosamente' 
            });
        }
    );
});

// Ruta principal
app.get('/', (req, res) => {
    res.send(`
        <h1>🐾 API de Adopción de Mascotas</h1>
        <p>El servidor está funcionando correctamente</p>
        <ul>
            <li><a href="/login.html">Ir a la aplicación</a></li>
        </ul>
        <p style="color: red;">⚠️ ADVERTENCIA: Las contraseñas se guardan en texto plano (sin encriptar)</p>
    `);
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📁 Frontend disponible en http://localhost:${PORT}/login.html`);
    console.log(`💾 Base de datos: formulario`);
    console.log(`📊 Tabla usuarios: login (campos: usuario, contrasena)`);
    console.log(`📊 Tabla mascotas: datos (campos: nombre, edad, tamano, sexo, raza, historia, est_salud)`);
    console.log(`⚠️  Contraseñas guardadas en texto plano (sin encriptado)`);
});