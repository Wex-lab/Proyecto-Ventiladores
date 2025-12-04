// URL de la API (backend)
const API_URL = 'http://localhost:5000/api';

// Variables globales
let ventiladores = [];
let ventiladorSeleccionado = null;
let sidebarColapsada = false;

// Función principal que se ejecuta al cargar la página
function initDashboard() {
    console.log('Inicializando dashboard...');
    
    // Cargar ventiladores
    cargarVentiladores();
    
    // Configurar eventos
    configurarEventos();
    
    // Mostrar dashboard por defecto
    mostrarSeccion('dashboard');
}

// Configurar eventos
function configurarEventos() {
    // Evento de búsqueda
    const buscarInput = document.getElementById('buscar-ventilador');
    if (buscarInput) {
        buscarInput.addEventListener('input', function(e) {
            filtrarVentiladores(e.target.value);
        });
    }
    
    // Evento para generar QR
    const btnGenerarQR = document.getElementById('btn-generar-qr');
    if (btnGenerarQR) {
        btnGenerarQR.addEventListener('click', generarQR);
    }
    
    // Evento para descargar QR
    const btnDescargarQR = document.getElementById('btn-descargar-qr');
    if (btnDescargarQR) {
        btnDescargarQR.addEventListener('click', descargarQR);
    }
    
    // Previsualizar QR al llenar formulario
    const formVentilador = document.getElementById('form-ventilador');
    if (formVentilador) {
        formVentilador.addEventListener('input', previsualizarQR);
    }
    
    // Toggle sidebar con tecla ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            toggleSidebar();
        }
    });
}

// Cargar ventiladores desde la API
async function cargarVentiladores() {
    try {
        mostrarCargando(true);
        
        // Intentar conectar al backend
        const response = await fetch(`${API_URL}/ventiladores`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            ventiladores = await response.json();
        } else {
            // Usar datos de ejemplo si hay error
            usarDatosEjemplo();
        }
        
        actualizarDashboard();
        actualizarTablaVentiladores();
        actualizarTablaRecientes();
        actualizarTablaQRSeleccion();
        
    } catch (error) {
        console.warn('Error al cargar ventiladores, usando datos de ejemplo:', error);
        usarDatosEjemplo();
        mostrarAlerta('warning', 'Usando datos de ejemplo. El backend no está disponible.');
    } finally {
        mostrarCargando(false);
    }
}

// Usar datos de ejemplo
function usarDatosEjemplo() {
    ventiladores = [
        {
            _id: '1',
            codigo: 'VM-001',
            modelo: 'ResMed AirSense 10',
            numeroSerie: 'RS123456',
            proveedor: 'MediTech Solutions',
            ubicacion: 'UCI - Piso 3',
            estado: 'operativo',
            fechaInstalacion: '2023-01-15T00:00:00.000Z',
            observaciones: 'Equipo nuevo, funcionando perfectamente',
            ultimaRevision: '2023-11-15T00:00:00.000Z'
        },
        {
            _id: '2',
            codigo: 'VM-002',
            modelo: 'Philips Respironics V60',
            numeroSerie: 'PH789012',
            proveedor: 'RVC Medical SRL', // PROVEEDOR NUEVO AGREGADO
            ubicacion: 'Emergencias',
            estado: 'mantenimiento',
            fechaInstalacion: '2023-02-20T00:00:00.000Z',
            observaciones: 'Requiere calibración mensual - Proveedor: RVC Medical SRL',
            ultimaRevision: '2023-11-10T00:00:00.000Z'
        },
        {
            _id: '3',
            codigo: 'VM-003',
            modelo: 'Drager Evita V500',
            numeroSerie: 'DR345678',
            proveedor: 'MediSupply',
            ubicacion: 'Terapia Intensiva',
            estado: 'operativo',
            fechaInstalacion: '2023-03-10T00:00:00.000Z',
            observaciones: 'Revisado el 15/11/2023',
            ultimaRevision: '2023-11-15T00:00:00.000Z'
        },
        {
            _id: '4',
            codigo: 'VM-004',
            modelo: 'Hamilton Medical C1',
            numeroSerie: 'HM901234',
            proveedor: 'RVC Medical SRL', // PROVEEDOR NUEVO AGREGADO
            ubicacion: 'Pediatría',
            estado: 'falla',
            fechaInstalacion: '2023-04-05T00:00:00.000Z',
            observaciones: 'Problema con sensor de presión - Contactar a RVC Medical SRL',
            ultimaRevision: '2023-10-20T00:00:00.000Z'
        },
        {
            _id: '5',
            codigo: 'VM-005',
            modelo: 'Maquet Servo-i',
            numeroSerie: 'MQ567890',
            proveedor: 'Respiratory Care',
            ubicacion: 'Neonatología',
            estado: 'operativo',
            fechaInstalacion: '2023-05-12T00:00:00.000Z',
            observaciones: 'Equipo de alta precisión',
            ultimaRevision: '2023-11-18T00:00:00.000Z'
        }
    ];
}

// Actualizar dashboard con estadísticas
function actualizarDashboard() {
    const total = ventiladores.length;
    const operativos = ventiladores.filter(v => v.estado === 'operativo').length;
    const mantenimiento = ventiladores.filter(v => v.estado === 'mantenimiento').length;
    const falla = ventiladores.filter(v => v.estado === 'falla').length;
    
    document.getElementById('total-ventiladores').textContent = total;
    document.getElementById('ventiladores-operativos').textContent = operativos;
    document.getElementById('ventiladores-mantenimiento').textContent = mantenimiento;
    document.getElementById('ventiladores-falla').textContent = falla;
}

// Actualizar tabla de ventiladores
function actualizarTablaVentiladores() {
    const tbody = document.getElementById('tabla-ventiladores');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    ventiladores.forEach(ventilador => {
        const tr = document.createElement('tr');
        
        // Obtener clase del badge según el estado
        const badgeClass = getBadgeClass(ventilador.estado);
        const estadoTexto = getEstadoTexto(ventilador.estado);
        
        // Formatear fecha
        const fecha = new Date(ventilador.ultimaRevision || ventilador.fechaInstalacion);
        const fechaFormateada = fecha.toLocaleDateString('es-ES');
        
        tr.innerHTML = `
            <td><strong>${ventilador.codigo}</strong></td>
            <td>${ventilador.modelo}</td>
            <td>${ventilador.numeroSerie}</td>
            <td>${ventilador.ubicacion}</td>
            <td><span class="badge ${badgeClass}">${estadoTexto}</span></td>
            <td>${fechaFormateada}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="editarVentilador('${ventilador._id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-info me-1" onclick="verDetalles('${ventilador._id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger me-1" onclick="eliminarVentilador('${ventilador._id}')">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="btn btn-sm btn-outline-success" onclick="seleccionarParaQR('${ventilador._id}')">
                    <i class="fas fa-qrcode"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Actualizar tabla de recientes (para dashboard)
function actualizarTablaRecientes() {
    const tbody = document.getElementById('tabla-recientes');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Tomar los 5 más recientes
    const recientes = [...ventiladores]
        .sort((a, b) => new Date(b.fechaInstalacion) - new Date(a.fechaInstalacion))
        .slice(0, 5);
    
    recientes.forEach(ventilador => {
        const tr = document.createElement('tr');
        
        const badgeClass = getBadgeClass(ventilador.estado);
        const estadoTexto = getEstadoTexto(ventilador.estado);
        
        tr.innerHTML = `
            <td><strong>${ventilador.codigo}</strong></td>
            <td>${ventilador.modelo}</td>
            <td>${ventilador.ubicacion}</td>
            <td><span class="badge ${badgeClass}">${estadoTexto}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-info me-1" onclick="verDetalles('${ventilador._id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="eliminarVentilador('${ventilador._id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Actualizar tabla para selección QR
function actualizarTablaQRSeleccion() {
    const tbody = document.getElementById('tabla-qr-seleccion');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    ventiladores.forEach(ventilador => {
        const tr = document.createElement('tr');
        
        const badgeClass = getBadgeClass(ventilador.estado);
        const estadoTexto = getEstadoTexto(ventilador.estado);
        
        tr.innerHTML = `
            <td>
                <input type="radio" name="ventiladorQR" value="${ventilador._id}" 
                       onchange="seleccionarVentiladorQR('${ventilador._id}')">
            </td>
            <td><strong>${ventilador.codigo}</strong></td>
            <td>${ventilador.modelo}</td>
            <td>${ventilador.ubicacion}</td>
            <td><span class="badge ${badgeClass}">${estadoTexto}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Obtener clase del badge según estado
function getBadgeClass(estado) {
    switch(estado) {
        case 'operativo': return 'badge-operativo';
        case 'mantenimiento': return 'badge-mantenimiento';
        case 'falla': return 'badge-falla';
        case 'reserva': return 'badge-reserva';
        default: return 'badge-secondary';
    }
}

// Obtener texto del estado
function getEstadoTexto(estado) {
    switch(estado) {
        case 'operativo': return 'Operativo';
        case 'mantenimiento': return 'Mantenimiento';
        case 'falla': return 'Con Fallas';
        case 'reserva': return 'En Reserva';
        default: return 'Desconocido';
    }
}

// Mostrar diferentes secciones
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    const secciones = document.querySelectorAll('.content-section');
    secciones.forEach(sec => sec.style.display = 'none');
    
    // Mostrar la sección seleccionada
    const seccionMostrar = document.getElementById(`${seccion}-content`);
    if (seccionMostrar) {
        seccionMostrar.style.display = 'block';
        
        // Actualizar datos según la sección
        switch(seccion) {
            case 'ventiladores':
                actualizarTablaVentiladores();
                break;
            case 'qr':
                actualizarTablaQRSeleccion();
                break;
        }
        
        // Cerrar sidebar en móviles
        if (window.innerWidth < 768) {
            toggleSidebar(true);
        }
    }
}

// Toggle sidebar
function toggleSidebar(colapsar) {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const sidebarToggle = document.getElementById('sidebarToggle');
    
    if (!sidebar || !sidebarToggle) return;
    
    if (colapsar !== undefined) {
        if (colapsar) {
            sidebar.classList.add('collapsed');
            mainContent.classList.add('expanded');
            sidebarToggle.innerHTML = '<i class="fas fa-bars"></i>';
            sidebarColapsada = true;
        } else {
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('expanded');
            sidebarToggle.innerHTML = '<i class="fas fa-times"></i>';
            sidebarColapsada = false;
        }
    } else {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
        
        // Actualizar icono
        const icon = sidebarToggle.querySelector('i');
        if (sidebar.classList.contains('collapsed')) {
            icon.className = 'fas fa-bars';
            sidebarColapsada = true;
        } else {
            icon.className = 'fas fa-times';
            sidebarColapsada = false;
        }
    }
    
    // Guardar preferencia
    localStorage.setItem('sidebarCollapsed', sidebarColapsada.toString());
}

// Filtrar ventiladores
function filtrarVentiladores(termino) {
    const tbody = document.getElementById('tabla-ventiladores');
    if (!tbody) return;
    
    const filas = tbody.querySelectorAll('tr');
    const terminoLower = termino.toLowerCase();
    
    filas.forEach(fila => {
        const textoFila = fila.textContent.toLowerCase();
        fila.style.display = textoFila.includes(terminoLower) ? '' : 'none';
    });
}

// Guardar nuevo ventilador
async function guardarVentilador() {
    const form = document.getElementById('form-ventilador');
    if (!form) return;
    
    // Validar formulario
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        mostrarAlerta('warning', 'Por favor, complete todos los campos requeridos.');
        return;
    }
    
    const formData = new FormData(form);
    const datosVentilador = {
        codigo: formData.get('codigo'),
        modelo: formData.get('modelo'),
        numeroSerie: formData.get('numeroSerie'),
        proveedor: formData.get('proveedor'),
        ubicacion: formData.get('ubicacion'),
        estado: formData.get('estado'),
        observaciones: formData.get('observaciones') || '',
        fechaInstalacion: new Date().toISOString(),
        ultimaRevision: new Date().toISOString()
    };
    
    try {
        mostrarCargando(true);
        
        // Enviar al backend
        const response = await fetch(`${API_URL}/ventiladores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosVentilador)
        });
        
        if (response.ok) {
            const nuevoVentilador = await response.json();
            
            // Agregar a la lista local
            ventiladores.push(nuevoVentilador);
            
            // Actualizar interfaces
            actualizarDashboard();
            actualizarTablaVentiladores();
            actualizarTablaRecientes();
            actualizarTablaQRSeleccion();
            
            // Mostrar éxito
            mostrarAlerta('success', '✅ Ventilador registrado exitosamente');
            
            // Limpiar formulario
            form.reset();
            form.classList.remove('was-validated');
            
            // Redirigir a la lista
            setTimeout(() => mostrarSeccion('ventiladores'), 1500);
            
        } else {
            const error = await response.json();
            mostrarAlerta('danger', `❌ Error: ${error.message || 'No se pudo registrar el ventilador'}`);
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta('danger', '❌ Error de conexión. Usando modo offline.');
        
        // Agregar localmente (modo offline)
        datosVentilador._id = Date.now().toString();
        ventiladores.push(datosVentilador);
        actualizarDashboard();
        actualizarTablaVentiladores();
        actualizarTablaRecientes();
        actualizarTablaQRSeleccion();
        mostrarSeccion('ventiladores');
        
    } finally {
        mostrarCargando(false);
    }
}

// Editar ventilador
function editarVentilador(id) {
    const ventilador = ventiladores.find(v => v._id === id);
    if (!ventilador) return;
    
    // Llenar formulario con datos del ventilador
    const form = document.getElementById('form-ventilador');
    if (form) {
        form.querySelector('[name="codigo"]').value = ventilador.codigo;
        form.querySelector('[name="modelo"]').value = ventilador.modelo;
        form.querySelector('[name="numeroSerie"]').value = ventilador.numeroSerie;
        form.querySelector('[name="proveedor"]').value = ventilador.proveedor;
        form.querySelector('[name="ubicacion"]').value = ventilador.ubicacion;
        form.querySelector('[name="estado"]').value = ventilador.estado;
        form.querySelector('[name="observaciones"]').value = ventilador.observaciones || '';
        
        // Cambiar texto del botón
        const btnGuardar = form.closest('.card-body').querySelector('.btn-primary');
        if (btnGuardar) {
            btnGuardar.innerHTML = '<i class="fas fa-save me-2"></i>Actualizar Ventilador';
            btnGuardar.onclick = function() { actualizarVentilador(id); };
        }
        
        // Mostrar sección de agregar/editar
        mostrarSeccion('agregar');
    }
}

// Actualizar ventilador
async function actualizarVentilador(id) {
    const form = document.getElementById('form-ventilador');
    if (!form) return;
    
    const formData = new FormData(form);
    const datosActualizados = {
        codigo: formData.get('codigo'),
        modelo: formData.get('modelo'),
        numeroSerie: formData.get('numeroSerie'),
        proveedor: formData.get('proveedor'),
        ubicacion: formData.get('ubicacion'),
        estado: formData.get('estado'),
        observaciones: formData.get('observaciones') || ''
    };
    
    try {
        const response = await fetch(`${API_URL}/ventiladores/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosActualizados)
        });
        
        if (response.ok) {
            // Actualizar localmente
            const index = ventiladores.findIndex(v => v._id === id);
            if (index !== -1) {
                ventiladores[index] = { ...ventiladores[index], ...datosActualizados };
            }
            
            mostrarAlerta('success', '✅ Ventilador actualizado exitosamente');
            actualizarDashboard();
            actualizarTablaVentiladores();
            actualizarTablaRecientes();
            actualizarTablaQRSeleccion();
            mostrarSeccion('ventiladores');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta('danger', 'Error al actualizar el ventilador');
    }
}

// FUNCIÓN NUEVA: Eliminar ventilador
async function eliminarVentilador(id) {
    // Mostrar modal de confirmación
    const confirmar = confirm('¿Estás seguro de que deseas eliminar este ventilador?\n\nEsta acción no se puede deshacer.');
    
    if (!confirmar) {
        return;
    }
    
    try {
        mostrarCargando(true);
        
        // Intentar eliminar en el backend
        const response = await fetch(`${API_URL}/ventiladores/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            // Eliminar de la lista local
            const indice = ventiladores.findIndex(v => v._id === id);
            if (indice !== -1) {
                ventiladores.splice(indice, 1);
            }
            
            // Actualizar interfaces
            actualizarDashboard();
            actualizarTablaVentiladores();
            actualizarTablaRecientes();
            actualizarTablaQRSeleccion();
            
            // Mostrar mensaje de éxito
            mostrarAlerta('success', '✅ Ventilador eliminado exitosamente');
            
        } else if (response.status === 404) {
            // El ventilador no existe en el backend, eliminar localmente
            const indice = ventiladores.findIndex(v => v._id === id);
            if (indice !== -1) {
                ventiladores.splice(indice, 1);
            }
            
            actualizarDashboard();
            actualizarTablaVentiladores();
            actualizarTablaRecientes();
            actualizarTablaQRSeleccion();
            
            mostrarAlerta('info', 'Ventilador eliminado (modo offline)');
            
        } else {
            const error = await response.json();
            mostrarAlerta('danger', `❌ Error: ${error.message || 'No se pudo eliminar el ventilador'}`);
        }
        
    } catch (error) {
        console.error('Error:', error);
        
        // Si hay error de conexión, eliminar localmente
        const indice = ventiladores.findIndex(v => v._id === id);
        if (indice !== -1) {
            ventiladores.splice(indice, 1);
        }
        
        actualizarDashboard();
        actualizarTablaVentiladores();
        actualizarTablaRecientes();
        actualizarTablaQRSeleccion();
        
        mostrarAlerta('warning', 'Ventilador eliminado (modo offline - sin conexión al servidor)');
        
    } finally {
        mostrarCargando(false);
    }
}

// Ver detalles del ventilador
function verDetalles(id) {
    const ventilador = ventiladores.find(v => v._id === id);
    if (!ventilador) return;
    
    // Crear modal de detalles
    const modalHTML = `
        <div class="modal fade" id="modalDetalles" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Detalles del Ventilador</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6>Información General</h6>
                                <p><strong>Código:</strong> ${ventilador.codigo}</p>
                                <p><strong>Modelo:</strong> ${ventilador.modelo}</p>
                                <p><strong>N° Serie:</strong> ${ventilador.numeroSerie}</p>
                                <p><strong>Proveedor:</strong> ${ventilador.proveedor}</p>
                            </div>
                            <div class="col-md-6">
                                <h6>Estado y Ubicación</h6>
                                <p><strong>Ubicación:</strong> ${ventilador.ubicacion}</p>
                                <p><strong>Estado:</strong> <span class="badge ${getBadgeClass(ventilador.estado)}">${getEstadoTexto(ventilador.estado)}</span></p>
                                <p><strong>Fecha Registro:</strong> ${new Date(ventilador.fechaInstalacion).toLocaleDateString()}</p>
                                <p><strong>Última Revisión:</strong> ${new Date(ventilador.ultimaRevision || ventilador.fechaInstalacion).toLocaleDateString()}</p>
                            </div>
                        </div>
                        ${ventilador.observaciones ? `
                        <div class="row mt-3">
                            <div class="col-12">
                                <h6>Observaciones</h6>
                                <p class="p-3 bg-light rounded">${ventilador.observaciones}</p>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="button" class="btn btn-primary" onclick="editarVentilador('${id}')">Editar</button>
                        <button type="button" class="btn btn-danger" onclick="eliminarVentilador('${id}')">Eliminar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar modal al DOM
    let modalContainer = document.getElementById('modal-container');
    if (!modalContainer) {
        modalContainer = document.createElement('div');
        modalContainer.id = 'modal-container';
        document.body.appendChild(modalContainer);
    }
    modalContainer.innerHTML = modalHTML;
    
    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('modalDetalles'));
    modal.show();
}

// Seleccionar ventilador para QR
function seleccionarVentiladorQR(id) {
    ventiladorSeleccionado = ventiladores.find(v => v._id === id);
    const btnGenerarQR = document.getElementById('btn-generar-qr');
    const btnDescargarQR = document.getElementById('btn-descargar-qr');
    
    if (ventiladorSeleccionado && btnGenerarQR && btnDescargarQR) {
        btnGenerarQR.disabled = false;
        btnDescargarQR.disabled = false;
        
        // Previsualizar datos
        const qrPreview = document.getElementById('qr-generated');
        qrPreview.innerHTML = `
            <div class="text-center">
                <h6>${ventiladorSeleccionado.codigo}</h6>
                <p class="small">${ventiladorSeleccionado.modelo}</p>
                <p class="small text-muted">${ventiladorSeleccionado.ubicacion}</p>
                <p class="small text-muted">Listo para generar QR</p>
            </div>
        `;
    }
}

// Seleccionar para QR desde otra página
function seleccionarParaQR(id) {
    mostrarSeccion('qr');
    setTimeout(() => {
        const radio = document.querySelector(`input[value="${id}"]`);
        if (radio) {
            radio.checked = true;
            seleccionarVentiladorQR(id);
        }
    }, 100);
}

// Generar código QR
function generarQR() {
    if (!ventiladorSeleccionado) return;
    
    const qrContainer = document.getElementById('qr-generated');
    const datosQR = {
        id: ventiladorSeleccionado._id,
        codigo: ventiladorSeleccionado.codigo,
        modelo: ventiladorSeleccionado.modelo,
        numeroSerie: ventiladorSeleccionado.numeroSerie,
        ubicacion: ventiladorSeleccionado.ubicacion,
        proveedor: ventiladorSeleccionado.proveedor,
        estado: ventiladorSeleccionado.estado,
        fechaGeneracion: new Date().toISOString()
    };
    
    // Generar QR simulado (en producción usarías una librería QR)
    qrContainer.innerHTML = `
        <div class="text-center">
            <div class="mb-3">
                <div style="display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; width: 200px; height: 200px; margin: 0 auto; background: white; padding: 10px; border-radius: 10px; border: 2px solid #eee;">
                    ${Array(100).fill(0).map((_, i) => 
                        `<div style="background-color: ${Math.random() > 0.5 ? '#000' : '#fff'}; border-radius: 2px;"></div>`
                    ).join('')}
                </div>
            </div>
            <h6>${ventiladorSeleccionado.codigo}</h6>
            <p class="small mb-1">${ventiladorSeleccionado.modelo}</p>
            <p class="small text-muted">${ventiladorSeleccionado.ubicacion}</p>
            <div class="mt-2">
                <small class="text-muted">
                    <i class="fas fa-info-circle"></i> Generado: ${new Date().toLocaleTimeString()}
                </small>
            </div>
        </div>
    `;
    
    mostrarAlerta('success', 'Código QR generado exitosamente');
}

// Descargar QR
function descargarQR() {
    if (!ventiladorSeleccionado) return;
    
    // Simular descarga
    const datosQR = {
        ventilador: ventiladorSeleccionado.codigo,
        modelo: ventiladorSeleccionado.modelo,
        serie: ventiladorSeleccionado.numeroSerie,
        ubicacion: ventiladorSeleccionado.ubicacion,
        fechaGeneracion: new Date().toISOString()
    };
    
    const datosStr = JSON.stringify(datosQR, null, 2);
    const blob = new Blob([datosStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR_${ventiladorSeleccionado.codigo}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    mostrarAlerta('info', 'Código QR descargado (simulación)');
}

// Imprimir QR
function imprimirQR() {
    window.print();
}

// Previsualizar QR en formulario
function previsualizarQR() {
    const form = document.getElementById('form-ventilador');
    if (!form) return;
    
    const codigo = form.querySelector('[name="codigo"]').value;
    const modelo = form.querySelector('[name="modelo"]').value;
    
    const qrPreview = document.getElementById('qr-preview');
    if (qrPreview && codigo && modelo) {
        qrPreview.innerHTML = `
            <div class="text-center">
                <div class="mb-2">
                    <div style="display: inline-block; padding: 15px; background: #fff; border: 2px dashed #ccc; border-radius: 10px;">
                        <div style="font-size: 12px; letter-spacing: 1px; color: #666;">VISTA PREVIA QR</div>
                        <div style="font-weight: bold; margin: 10px 0; font-size: 18px;">${codigo}</div>
                        <div style="font-size: 12px;">${modelo}</div>
                    </div>
                </div>
                <small class="text-muted">Vista previa del código QR</small>
            </div>
        `;
    }
}

// Funciones de utilidad
function mostrarCargando(mostrar) {
    const botones = document.querySelectorAll('button');
    if (mostrar) {
        botones.forEach(btn => btn.disabled = true);
        // Podrías agregar un spinner aquí
    } else {
        botones.forEach(btn => btn.disabled = false);
    }
}

function mostrarAlerta(tipo, mensaje) {
    const alertContainer = document.getElementById('alert-container');
    if (!alertContainer) return;
    
    const alertId = 'alert-' + Date.now();
    const alertHTML = `
        <div id="${alertId}" class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            ${mensaje}
            <button type="button" class="btn-close" onclick="document.getElementById('${alertId}').remove()"></button>
        </div>
    `;
    
    alertContainer.insertAdjacentHTML('afterbegin', alertHTML);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        const alert = document.getElementById(alertId);
        if (alert) alert.remove();
    }, 5000);
}

function actualizarDatos() {
    cargarVentiladores();
    mostrarAlerta('info', 'Datos actualizados');
}

function simularEscanerQR() {
    mostrarAlerta('info', 'Función de escaneo QR - En desarrollo');
    // Aquí integrarías un escáner de QR real
}

// Funciones para reportes
function generarReporte() {
    mostrarAlerta('info', 'Generando reporte PDF... (simulación)');
    // Aquí implementarías generación de PDF
}

// Inicializar cuando el DOM esté listo
if (typeof initDashboard !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initDashboard);
}