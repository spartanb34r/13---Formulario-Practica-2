// URL de la API
const API_URL = 'http://localhost:3000/api';

// ========== FUNCIONES DE LOGIN ==========

async function iniciarSesion() {
    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;
    
    if (!usuario || !password) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar sesión
            localStorage.setItem('sesionActiva', JSON.stringify({ usuario: data.usuario }));
            alert('¡Bienvenido ' + data.usuario + '!');
            window.location.href = 'menu principal.html';
        } else {
            alert(data.error || 'Error al iniciar sesión');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}

// ========== FUNCIONES DE REGISTRO ==========

async function registrarUsuario() {
    const usuario = document.getElementById('nuevoUsuario').value;
    const password = document.getElementById('nuevaPassword').value;
    const confirmar = document.getElementById('confirmarPassword').value;
    
    if (!usuario || !password || !confirmar) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    if (password !== confirmar) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Usuario registrado exitosamente');
            window.location.href = 'login.html';
        } else {
            alert(data.error || 'Error al registrar usuario');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}

// ========== FUNCIONES DE MASCOTAS ==========

async function cargarMascotas() {
    const listaMascotas = document.getElementById('listaMascotas');
    
    if (!listaMascotas) return;
    
    try {
        const response = await fetch(`${API_URL}/mascotas`);
        const mascotas = await response.json();
        
        if (mascotas.length === 0) {
            listaMascotas.innerHTML = '<p style="text-align: center; font-size: 20px; grid-column: 1/-1;">No hay mascotas registradas</p>';
            return;
        }
        
        listaMascotas.innerHTML = '';
        
        mascotas.forEach(mascota => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta-mascota';
            tarjeta.onclick = () => verDetalle(mascota.id);
            
            tarjeta.innerHTML = `
                <img src="${mascota.imagen || 'https://via.placeholder.com/300x250?text=Sin+Imagen'}" 
                     alt="${mascota.nombre}" 
                     class="imagen-mascota" 
                     onerror="this.src='https://via.placeholder.com/300x250?text=Sin+Imagen'">
                <div class="info-mascota">
                    <h2>${mascota.nombre}</h2>
                    <p><strong>Tipo:</strong> ${mascota.tipo}</p>
                    <p><strong>Raza:</strong> ${mascota.raza}</p>
                    <p><strong>Edad:</strong> ${mascota.edad} año${mascota.edad !== 1 ? 's' : ''}</p>
                    <p><strong>Sexo:</strong> ${mascota.sexo}</p>
                </div>
            `;
            
            listaMascotas.appendChild(tarjeta);
        });
    } catch (error) {
        console.error('Error:', error);
        listaMascotas.innerHTML = '<p style="text-align: center; font-size: 20px; grid-column: 1/-1; color: red;">Error al cargar mascotas</p>';
    }
}

async function registrarMascota() {
    const nombre = document.getElementById('nombreMascota').value;
    const tipo = document.getElementById('tipoMascota').value;
    const raza = document.getElementById('razaMascota').value;
    const edad = document.getElementById('edadMascota').value;
    const sexo = document.getElementById('sexoMascota').value;
    const color = document.getElementById('colorMascota').value;
    const descripcion = document.getElementById('descripcionMascota').value;
    const imagen = document.getElementById('imagenMascota').value;
    
    if (!nombre || !tipo || !raza || !edad || !sexo || !color || !descripcion) {
        alert('Por favor completa todos los campos obligatorios');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/mascotas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre,
                tipo,
                raza,
                edad: parseInt(edad),
                sexo,
                color,
                descripcion,
                imagen
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('¡Mascota registrada exitosamente!');
            window.location.href = 'menu principal.html';
        } else {
            alert(data.error || 'Error al registrar mascota');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}

async function cargarDetalleMascota() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    const detalleContenido = document.getElementById('detalleContenido');
    
    if (!id) {
        detalleContenido.innerHTML = '<p>ID de mascota no válido</p>';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/mascotas/${id}`);
        const mascota = await response.json();
        
        if (!response.ok) {
            detalleContenido.innerHTML = '<p>Mascota no encontrada</p>';
            return;
        }
        
        const estadoAdopcion = mascota.adoptado 
            ? '<p style="color: #4CAF50; font-size: 20px; font-weight: bold;">✓ Esta mascota ya fue adoptada</p>'
            : '<button class="boton-adoptar" onclick="adoptarMascota(' + mascota.id + ')">¡Quiero adoptarlo!</button>';
        
        detalleContenido.innerHTML = `
            <img src="${mascota.imagen || 'https://via.placeholder.com/900x500?text=Sin+Imagen'}" 
                 alt="${mascota.nombre}" 
                 class="detalle-imagen" 
                 onerror="this.src='https://via.placeholder.com/900x500?text=Sin+Imagen'">
            <div class="detalle-info">
                <h1>${mascota.nombre}</h1>
                <p><strong>Tipo:</strong> ${mascota.tipo}</p>
                <p><strong>Raza:</strong> ${mascota.raza}</p>
                <p><strong>Edad:</strong> ${mascota.edad} año${mascota.edad !== 1 ? 's' : ''}</p>
                <p><strong>Sexo:</strong> ${mascota.sexo}</p>
                <p><strong>Color:</strong> ${mascota.color}</p>
                <p><strong>Descripción:</strong> ${mascota.descripcion}</p>
                ${estadoAdopcion}
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        detalleContenido.innerHTML = '<p style="color: red;">Error al cargar detalle de mascota</p>';
    }
}

async function adoptarMascota(id) {
    try {
        const response = await fetch(`${API_URL}/mascotas/${id}/adoptar`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('¡Gracias por tu interés en adoptar! Pronto nos pondremos en contacto contigo.');
            location.reload();
        } else {
            alert(data.error || 'Error al adoptar mascota');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}

// ========== FUNCIONES AUXILIARES ==========

function verDetalle(id) {
    window.location.href = `detalle de mascota.html?id=${id}`;
}

function volverAlMenu() {
    window.location.href = 'menu principal.html';
}

function cerrarSesion() {
    localStorage.removeItem('sesionActiva');
    alert('Sesión cerrada exitosamente');
    window.location.href = 'login.html';
}