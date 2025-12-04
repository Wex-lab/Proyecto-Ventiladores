// Datos de usuarios de ejemplo (en producción esto vendría de una base de datos)
const usuarios = {
    admin: {
        username: "admin.caminos",
        password: "admin123",
        rol: "Administrador",
        nombre: "Administrador del Sistema",
        institución: "Caja de Salud Caminos - Santa Cruz"
    },
    caminos: {
        username: "jperez.caminos",
        password: "salud123",
        rol: "Personal de Salud",
        nombre: "Juan Pérez",
        institución: "Caja de Salud Caminos - Santa Cruz"
    },
    proveedor: {
        username: "proveedor.meditech",
        password: "proveedor123",
        rol: "Proveedor Externo",
        nombre: "María González",
        institución: "MediTech Solutions"
    }
};

// Cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log("Sistema de Login iniciado");
    
    // Configurar el toggle de mostrar/ocultar contraseña
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Cambiar el icono
            const icon = this.querySelector('i');
            if (type === 'password') {
                icon.className = 'fas fa-eye';
            } else {
                icon.className = 'fas fa-eye-slash';
            }
        });
    }
    
    // Configurar el formulario de login
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();
            event.stopPropagation();
            
            // Ocultar mensajes de error anteriores
            errorMessage.style.display = 'none';
            
            // Obtener datos del formulario
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            
            // Validaciones básicas
            if (!username || !password) {
                showError('Por favor, completa todos los campos requeridos');
                return;
            }
            
            // Mostrar modal de carga
            const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
            loadingModal.show();
            
            // Simular proceso de autenticación (con retardo para efecto de carga)
            setTimeout(() => {
                // Buscar usuario
                const user = autenticarUsuario(username, password);
                
                if (user) {
                    // Login exitoso
                    console.log('Login exitoso:', user);
                    
                    // Guardar en localStorage (en producción usarías tokens JWT)
                    localStorage.setItem('usuarioAutenticado', 'true');
                    localStorage.setItem('usuarioRol', user.rol);
                    localStorage.setItem('usuarioNombre', user.nombre);
                    localStorage.setItem('usuarioInstitucion', user.institución);
                    
                    // Redirigir al dashboard
                    window.location.href = 'index.html';
                } else {
                    // Login fallido
                    loadingModal.hide();
                    showError('Usuario o contraseña incorrectos. Por favor, intenta nuevamente.');
                }
            }, 1500); // Simular delay de red
        });
    }
    
    // Configurar validación con Bootstrap
    if (loginForm) {
        loginForm.classList.add('was-validated');
    }
});

// Función para autenticar usuario
function autenticarUsuario(username, password) {
    // Buscar en los usuarios de prueba
    for (const key in usuarios) {
        const user = usuarios[key];
        if (user.username === username && user.password === password) {
            return user;
        }
    }
    
    // También permitir login con cualquiera de los usuarios de ejemplo
    if (username === "admin" && password === "admin") {
        return usuarios.admin;
    }
    
    return null;
}

// Función para mostrar errores
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }
}

// Función para llenar credenciales según el rol (para testing)
function fillCredentials(role) {
    let username = '';
    let password = '';
    
    switch(role) {
        case 'admin':
            username = 'admin.caminos';
            password = 'admin123';
            break;
        case 'caminos':
            username = 'jperez.caminos';
            password = 'salud123';
            break;
        case 'proveedor':
            username = 'proveedor.meditech';
            password = 'proveedor123';
            break;
    }
    
    document.getElementById('username').value = username;
    document.getElementById('password').value = password;
    
    // Mostrar mensaje informativo
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.className = 'alert alert-info';
    errorMessage.innerHTML = `
        <i class="fas fa-info-circle"></i> 
        Credenciales de ${role} cargadas. Haz clic en "Iniciar Sesión" para continuar.
    `;
    errorMessage.style.display = 'block';
}

// Verificar si ya está logueado (para redirigir desde index.html si no hay sesión)
function verificarAutenticacion() {
    const usuarioAutenticado = localStorage.getItem('usuarioAutenticado');
    
    if (!usuarioAutenticado || usuarioAutenticado !== 'true') {
        // Redirigir a login si no está autenticado
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// Cerrar sesión
function cerrarSesion() {
    localStorage.removeItem('usuarioAutenticado');
    localStorage.removeItem('usuarioRol');
    localStorage.removeItem('usuarioNombre');
    localStorage.removeItem('usuarioInstitucion');
    window.location.href = 'login.html';
}

// Obtener información del usuario actual
function obtenerUsuarioActual() {
    return {
        autenticado: localStorage.getItem('usuarioAutenticado') === 'true',
        rol: localStorage.getItem('usuarioRol'),
        nombre: localStorage.getItem('usuarioNombre'),
        institucion: localStorage.getItem('usuarioInstitucion')
    };
}

// Mostrar información del usuario en la barra de navegación
function mostrarInfoUsuario() {
    const usuario = obtenerUsuarioActual();
    
    if (usuario.autenticado) {
        const elementosUsuario = document.querySelectorAll('.user-info');
        
        elementosUsuario.forEach(elemento => {
            if (elemento.classList.contains('user-name')) {
                elemento.textContent = usuario.nombre;
            } else if (elemento.classList.contains('user-role')) {
                elemento.textContent = `${usuario.rol} - ${usuario.institucion}`;
            }
        });
        
        // Mostrar opciones según el rol
        if (usuario.rol === 'Proveedor Externo') {
            const elementosRestringidos = document.querySelectorAll('.restricted-to-provider');
            elementosRestringidos.forEach(el => el.style.display = 'block');
        }
    }
}