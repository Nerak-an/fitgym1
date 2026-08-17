// ==================== FITGYM SPA ====================
const API_URL = 'api/';

const state = {
    usuario: JSON.parse(localStorage.getItem('fitgym_usuario')) || null,
    vistaActual: 'login'
};

const router = {
    rutas: {
        'login': () => cargarVistaLogin(),
        'dashboard': () => cargarVistaDashboard(),
        'ejercicios': () => cargarVistaEjercicios(),
        'rutinas': () => cargarVistaRutinas(),
        'seguimiento': () => cargarVistaSeguimiento(),
        'estadisticas': () => cargarVistaEstadisticas()
    },
    
    navegar(vista) {
        if (!state.usuario && vista !== 'login') {
            vista = 'login';
        }
        state.vistaActual = vista;
        window.location.hash = vista;
        this.rutas[vista]();
    }
};

const api = {
    async get(endpoint) {
        const res = await fetch(API_URL + endpoint);
        return res.json();
    },
    
    async post(endpoint, data) {
        const res = await fetch(API_URL + endpoint, {
            method: 'POST',
            body: data
        });

        const text = await res.text();
        if (!text) {
            return {success: false, message: res.statusText || 'No se recibió respuesta del servidor'};
        }

        try {
            return JSON.parse(text);
        } catch (e) {
            const cleanText = text.replace(/<[^>]*>/g, '').trim();
            return {
                success: false,
                message: cleanText || `Respuesta inválida del servidor (${res.status})`
            };
        }
    },
    
    async put(endpoint, data) {
        if (data instanceof FormData) {
            data.append('_method', 'PUT');
            const res = await fetch(API_URL + endpoint, {
                method: 'POST',
                body: data
            });
            return res.json();
        }

        const res = await fetch(API_URL + endpoint, {
            method: 'PUT',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(data)
        });
        return res.json();
    },
    
    async delete(endpoint) {
        const res = await fetch(API_URL + endpoint, {method: 'DELETE'});
        return res.json();
    }
};

const components = {
    navbar(usuario) {
        return `
        <nav class="navbar">
            <div class="nav-brand">
                <i class="fas fa-dumbbell logo-icon"></i>
                <span>FitGym</span>
            </div>
            <div class="nav-menu">
                <a href="#dashboard" class="${state.vistaActual === 'dashboard' ? 'active' : ''}"><i class="fas fa-home"></i> Inicio</a>
                <a href="#ejercicios" class="${state.vistaActual === 'ejercicios' ? 'active' : ''}"><i class="fas fa-dumbbell"></i> Ejercicios</a>
                <a href="#rutinas" class="${state.vistaActual === 'rutinas' ? 'active' : ''}"><i class="fas fa-list"></i> Rutinas</a>
                <a href="#seguimiento" class="${state.vistaActual === 'seguimiento' ? 'active' : ''}"><i class="fas fa-clipboard-check"></i> Seguimiento</a>
                <a href="#estadisticas" class="${state.vistaActual === 'estadisticas' ? 'active' : ''}"><i class="fas fa-chart-line"></i> Estadísticas</a>
            </div>
            <div class="nav-user">
                <img src="${usuario?.foto_perfil ? API_URL + '../' + usuario.foto_perfil : 'app/assets/images/default-avatar.png'}" class="avatar">
                <span>${usuario?.nombre || 'Usuario'}</span>
                <button onclick="logout()" class="btn-logout"><i class="fas fa-sign-out-alt"></i></button>
            </div>
        </nav>`;
    },

    modal(id, title, content) {
        return `
        <div id="${id}" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button onclick="cerrarModal('${id}')" class="btn-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        </div>`;
    }
};

function mostrarNotificacion(mensaje, tipo = 'info') {
    const texto = (mensaje || '').toString().trim() || (tipo === 'success' ? 'Operación completada' : 'Ocurrió un error');
    const notif = document.createElement('div');
    notif.className = `notificacion ${tipo}`;

    const icon = document.createElement('span');
    icon.className = 'notificacion-icon';
    icon.innerHTML = `<i class="fas fa-${tipo === 'success' ? 'check-circle' : tipo === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>`;

    const text = document.createElement('span');
    text.className = 'notificacion-text';
    text.textContent = texto;

    notif.appendChild(icon);
    notif.appendChild(text);

    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
}

function escapeHtml(value = '') {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ==================== VISTAS ====================

function cargarVistaLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
    <div class="login-container">
        <div class="login-card">
            <div class="login-logo">
                <i class="fas fa-dumbbell" style="font-size: 4rem; color: var(--primary);"></i>
                <h1>FitGym</h1>
                <p>Seguimiento de Rutinas</p>
            </div>
            <form id="loginForm" onsubmit="handleLogin(event)">
                <div class="form-group">
                    <label><i class="fas fa-envelope"></i> Correo</label>
                    <input type="email" id="correo" required placeholder="tu@correo.com">
                </div>
                <div class="form-group">
                    <label><i class="fas fa-lock"></i> Contraseña</label>
                    <input type="password" id="contrasena" required placeholder="••••••••">
                </div>
                <button type="submit" class="btn-primary btn-block">
                    <i class="fas fa-sign-in-alt"></i> INICIAR SESIÓN
                </button>
            </form>
            <div class="login-footer">
                <p>¿No tienes cuenta? <a href="#" onclick="mostrarRegistro(event); return false;">Crear cuenta</a></p>
            </div>
        </div>
    </div>
    
    ${modalRegistro()}`;
}

function modalRegistro() {
    return `
    <div id="modalRegistro" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-user-plus"></i> Crear Cuenta</h3>
                <button onclick="cerrarModal('modalRegistro')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="formRegistro" onsubmit="guardarRegistro(event)" enctype="multipart/form-data">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nombre</label>
                            <input type="text" name="nombre" required>
                        </div>
                        <div class="form-group">
                            <label>Apellido</label>
                            <input type="text" name="apellido" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Correo</label>
                        <input type="email" name="correo" required>
                    </div>
                    <div class="form-group">
                        <label>Contraseña</label>
                        <input type="password" name="contrasena" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Fecha Nacimiento</label>
                            <input type="date" name="fecha_nacimiento">
                        </div>
                        <div class="form-group">
                            <label>Peso Inicial (kg)</label>
                            <input type="number" step="0.1" name="peso_inicial">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Altura (cm)</label>
                        <input type="number" step="0.01" name="altura">
                    </div>
                    <div class="form-group">
                        <label>Foto de Perfil</label>
                        <div class="file-upload">
                            <input type="file" name="foto" accept="image/*" id="inputFotoRegistro" onchange="previewImagen(this, 'previewRegistro')">
                            <label for="inputFotoRegistro"><i class="fas fa-camera"></i> Seleccionar imagen</label>
                            <img id="previewRegistro" class="preview-img">
                        </div>
                    </div>
                    <button type="submit" class="btn-primary btn-block"><i class="fas fa-save"></i> Registrarse</button>
                </form>
            </div>
        </div>
    </div>`;
}

async function handleLogin(e) {
    e.preventDefault();
    const correo = document.getElementById('correo').value;
    const contrasena = document.getElementById('contrasena').value;
    
    try {
        const formData = new FormData();
        formData.append('action', 'login');
        formData.append('correo', correo);
        formData.append('contrasena', contrasena);
        
        const res = await api.post('usuarios', formData);
        if (res.success) {
            state.usuario = res.usuario;
            localStorage.setItem('fitgym_usuario', JSON.stringify(res.usuario));
            router.navegar('dashboard');
        } else {
            mostrarNotificacion(res.message || 'Credenciales incorrectas', 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error de conexion', 'error');
    }
}

function mostrarRegistro(event) {
    if (event && event.preventDefault) event.preventDefault();
    document.getElementById('modalRegistro').style.display = 'flex';
}

async function guardarRegistro(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    
    try {
        const res = await api.post('usuarios', formData);
        if (res.success) {
            cerrarModal('modalRegistro');
            form.reset();
            document.getElementById('previewRegistro').src = '';
            mostrarNotificacion(res.message || 'Cuenta creada correctamente', 'success');
        } else {
            mostrarNotificacion(res.message || 'Error al registrar usuario', 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al registrar', 'error');
    }
}

function logout() {
    state.usuario = null;
    localStorage.removeItem('fitgym_usuario');
    router.navegar('login');
}

function cerrarModal(id) {
    document.getElementById(id).style.display = 'none';
}

function previewImagen(input, previewId) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById(previewId).src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// ==================== DASHBOARD ====================
async function cargarVistaDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = components.navbar(state.usuario) + `
    <div class="main-container">
        <main class="main-content">
            <h2><i class="fas fa-home"></i> Panel Principal</h2>
            <div class="dashboard-grid">
                <div class="card stat-card">
                    <div class="stat-icon blue"><i class="fas fa-dumbbell"></i></div>
                    <div class="stat-info">
                        <h3 id="totalEjercicios">0</h3>
                        <p>Ejercicios Hoy</p>
                    </div>
                </div>
                <div class="card stat-card">
                    <div class="stat-icon green"><i class="fas fa-fire"></i></div>
                    <div class="stat-info">
                        <h3 id="calorias">0</h3>
                        <p>Calorias</p>
                    </div>
                </div>
                <div class="card stat-card">
                    <div class="stat-icon orange"><i class="fas fa-clock"></i></div>
                    <div class="stat-info">
                        <h3 id="tiempo">0</h3>
                        <p>Minutos</p>
                    </div>
                </div>
                <div class="card stat-card">
                    <div class="stat-icon purple"><i class="fas fa-trophy"></i></div>
                    <div class="stat-info">
                        <h3 id="racha">0</h3>
                        <p>Dias Racha</p>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3><i class="fas fa-chart-line"></i> Rendimiento Semanal</h3>
                <canvas id="chartSemanal" height="100"></canvas>
            </div>
            
            <div class="card">
                <h3><i class="fas fa-calendar-day"></i> Rutina de Hoy</h3>
                <div id="rutinaHoy">
                    <p class="empty-state">No tienes rutina asignada para hoy</p>
                </div>
            </div>
        </main>
    </div>`;
    
    cargarDatosDashboard();
}

async function cargarDatosDashboard() {
    try {
        const hoy = new Date().toISOString().split('T')[0];
        const diaSemana = ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'][new Date().getDay()];
        
        // Cargar rutinas del usuario
        const rutinas = await api.get(`rutinas?id_usuario=${state.usuario.id_usuario}`);
        const rutinaHoy = rutinas.find(r => r.dia_semana === diaSemana);
        
        if (rutinaHoy) {
            const detalle = await api.get(`rutinas/${rutinaHoy.id_rutina}?detalle=1`);
            document.getElementById('rutinaHoy').innerHTML = detalle.map(ej => `
                <div class="ejercicio-rutina-item">
                    <img src="${ej.imagen_ejercicio ? API_URL + '../' + ej.imagen_ejercicio : 'app/assets/images/default-exercise.png'}" class="ejercicio-mini">
                    <div>
                        <h4>${ej.ejercicio_nombre}</h4>
                        <p>${ej.series} series x ${ej.repeticiones} reps | ${ej.peso_sugerido}kg</p>
                    </div>
                    <button onclick="router.navegar('seguimiento')" class="btn-primary btn-sm">Iniciar</button>
                </div>
            `).join('');
        }
        
        // Cargar estadisticas semanales
        const fechaInicio = new Date();
        fechaInicio.setDate(fechaInicio.getDate() - 7);
        const stats = await api.get(`seguimiento?tipo=estadisticas&id_usuario=${state.usuario.id_usuario}&fecha_inicio=${fechaInicio.toISOString().split('T')[0]}&fecha_fin=${hoy}`);
        
        if (stats.length > 0) {
            const totalEj = stats.reduce((a, b) => a + parseInt(b.total_ejercicios), 0);
            const totalMin = Math.round(stats.reduce((a, b) => a + parseInt(b.tiempo_total), 0) / 60);
            
            document.getElementById('totalEjercicios').textContent = totalEj;
            document.getElementById('tiempo').textContent = totalMin;
            document.getElementById('calorias').textContent = Math.round(totalMin * 8);
            document.getElementById('racha').textContent = stats.length;
            
            // Grafico
            const ctx = document.getElementById('chartSemanal').getContext('2d');
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: stats.map(s => s.fecha),
                    datasets: [{
                        label: 'Ejercicios',
                        data: stats.map(s => s.total_ejercicios),
                        borderColor: '#8B0000',
                        backgroundColor: 'rgba(139, 0, 0, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true } }
                }
            });
        }
    } catch (e) {
        console.error('Error cargando dashboard:', e);
    }
}

// ==================== EJERCICIOS ====================
async function cargarVistaEjercicios() {
    const app = document.getElementById('app');
    app.innerHTML = components.navbar(state.usuario) + `
    <div class="main-container">
        <main class="main-content">
            <div class="header-actions">
                <h2><i class="fas fa-dumbbell"></i> Catalogo de Ejercicios</h2>
                <button onclick="mostrarFormEjercicio()" class="btn-primary">
                    <i class="fas fa-plus"></i> Nuevo Ejercicio
                </button>
            </div>
            
            <div class="filters-container">
                <div class="filters">
                    <div class="filter-group">
                        <label><i class="fas fa-search"></i> Buscar</label>
                        <input type="text" id="buscarEjercicio" placeholder="Nombre o descripción..." onkeyup="filtrarEjercicios()">
                    </div>
                    <div class="filter-group">
                        <label><i class="fas fa-layer-group"></i> Grupo Muscular</label>
                        <select id="filtroGrupo" onchange="filtrarEjercicios()">
                            <option value="">Todos los grupos</option>
                            <option value="Pecho">Pecho</option>
                            <option value="Espalda">Espalda</option>
                            <option value="Piernas">Piernas</option>
                            <option value="Hombros">Hombros</option>
                            <option value="Brazos">Brazos</option>
                            <option value="Core">Core</option>
                            <option value="Cardio">Cardio</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label><i class="fas fa-map-marker-alt"></i> Lugar</label>
                        <select id="filtroLugar" onchange="filtrarEjercicios()">
                            <option value="">Todos los lugares</option>
                            <option value="Hogar">Hogar</option>
                            <option value="Gimnasio">Gimnasio</option>
                        </select>
                    </div>
                    <button onclick="limpiarFiltrosEjercicios()" class="btn-primary btn-sm">
                        <i class="fas fa-times"></i> Limpiar filtros
                    </button>
                </div>
            </div>
            
            <div id="gridEjercicios" class="grid-ejercicios"></div>
        </main>
    </div>
    
    ${modalEjercicio()}`;
    
    cargarEjercicios();
}

function modalEjercicio() {
    return `
    <div id="modalEjercicio" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-plus-circle"></i> Nuevo Ejercicio</h3>
                <button onclick="cerrarModal('modalEjercicio')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="formEjercicio" onsubmit="guardarEjercicio(event)" enctype="multipart/form-data">
                    <input type="hidden" name="id_usuario" value="${state.usuario?.id_usuario || ''}">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nombre</label>
                            <input type="text" name="nombre" required>
                        </div>
                        <div class="form-group">
                            <label>Grupo Muscular</label>
                            <select name="grupo_muscular" required>
                                <option value="Pecho">Pecho</option>
                                <option value="Espalda">Espalda</option>
                                <option value="Piernas">Piernas</option>
                                <option value="Hombros">Hombros</option>
                                <option value="Brazos">Brazos</option>
                                <option value="Core">Core</option>
                                <option value="Cardio">Cardio</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Descripcion</label>
                        <textarea name="descripcion" rows="3"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Dificultad</label>
                            <select name="dificultad">
                                <option value="Principiante">Principiante</option>
                                <option value="Intermedio">Intermedio</option>
                                <option value="Avanzado">Avanzado</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Lugar</label>
                            <select name="tipo_lugar">
                                <option value="Ambos">Ambos</option>
                                <option value="Hogar">Hogar</option>
                                <option value="Gimnasio">Gimnasio</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Foto del Ejercicio</label>
                        <div class="file-upload">
                            <input type="file" name="imagen" accept="image/*" id="inputImagen" onchange="previewImagen(this, 'previewImg')">
                            <label for="inputImagen"><i class="fas fa-camera"></i> Seleccionar imagen</label>
                            <img id="previewImg" class="preview-img">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>URL Video (opcional)</label>
                        <input type="url" name="video_url" placeholder="https://youtube.com/...">
                    </div>
                    <button type="submit" class="btn-primary btn-block"><i class="fas fa-save"></i> Guardar Ejercicio</button>
                </form>
            </div>
        </div>
    </div>
    
    <div id="modalEditarEjercicio" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Editar Ejercicio</h3>
                <button onclick="cerrarModal('modalEditarEjercicio')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body" id="editarEjercicioBody"></div>
        </div>
    </div>`;
}

async function cargarEjercicios() {
    const grid = document.getElementById('gridEjercicios');
    const filtro = document.getElementById('buscarEjercicio')?.value || '';
    const grupo = document.getElementById('filtroGrupo')?.value || '';
    const lugar = document.getElementById('filtroLugar')?.value || '';
    
    try {
        let url = 'ejercicios?';
        if (state.usuario?.id_usuario) url += `id_usuario=${state.usuario.id_usuario}&`;
        if (filtro) url += `filtro=${encodeURIComponent(filtro)}&`;
        if (grupo) url += `grupo=${encodeURIComponent(grupo)}&`;
        if (lugar) url += `lugar=${encodeURIComponent(lugar)}`;
        
        const data = await api.get(url);
        grid.innerHTML = data.length ? data.map(ej => `
            <div class="ejercicio-card">
                <div class="ejercicio-img">
                    <img src="${ej.imagen_ejercicio ? API_URL + '../' + ej.imagen_ejercicio : 'app/assets/images/default-exercise.png'}" alt="${escapeHtml(ej.nombre)}">
                    <span class="badge-grupo">${escapeHtml(ej.grupo_muscular)}</span>
                    <span class="badge-lugar">${escapeHtml(ej.tipo_lugar)}</span>
                </div>
                <div class="ejercicio-info">
                    <h4>${escapeHtml(ej.nombre)}</h4>
                    <p>${escapeHtml(ej.descripcion ? ej.descripcion.substring(0, 60) + '...' : 'Sin descripcion')}</p>
                    <div class="ejercicio-meta">
                        <span class="dificultad ${escapeHtml(ej.dificultad.toLowerCase())}">${escapeHtml(ej.dificultad)}</span>
                    </div>
                    <div class="ejercicio-actions">
                        <button onclick="editarEjercicio(${ej.id_ejercicio})" class="btn-icon"><i class="fas fa-edit"></i></button>
                        <button onclick="eliminarEjercicio(${ej.id_ejercicio})" class="btn-icon danger"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            </div>
        `).join('') : '<p class="empty-state">No se encontraron ejercicios</p>';
    } catch (e) {
        grid.innerHTML = '<p class="error">Error al cargar ejercicios</p>';
    }
}

function filtrarEjercicios() {
    cargarEjercicios();
}

function limpiarFiltrosEjercicios() {
    document.getElementById('buscarEjercicio').value = '';
    document.getElementById('filtroGrupo').value = '';
    document.getElementById('filtroLugar').value = '';
    cargarEjercicios();
}

function mostrarFormEjercicio() {
    document.getElementById('modalEjercicio').style.display = 'flex';
}

async function guardarEjercicio(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    
    try {
        const res = await api.post('ejercicios', formData);
        if (res.success) {
            cerrarModal('modalEjercicio');
            form.reset();
            document.getElementById('previewImg').src = '';
            cargarEjercicios();
            mostrarNotificacion('Ejercicio guardado correctamente', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al guardar', 'error');
    }
}

async function editarEjercicio(id) {
    try {
        const ej = await api.get(`ejercicios/${id}?id_usuario=${state.usuario.id_usuario}`);
        if (ej.error) return;
        
        document.getElementById('editarEjercicioBody').innerHTML = `
            <form id="formEditarEjercicio" onsubmit="actualizarEjercicio(event, ${id})" enctype="multipart/form-data">
                <div class="form-row">
                    <div class="form-group">
                        <label>Nombre</label>
                        <input type="text" name="nombre" value="${escapeHtml(ej.nombre)}" required>
                    </div>
                    <div class="form-group">
                        <label>Grupo Muscular</label>
                        <select name="grupo_muscular">
                            <option value="Pecho" ${ej.grupo_muscular === 'Pecho' ? 'selected' : ''}>Pecho</option>
                            <option value="Espalda" ${ej.grupo_muscular === 'Espalda' ? 'selected' : ''}>Espalda</option>
                            <option value="Piernas" ${ej.grupo_muscular === 'Piernas' ? 'selected' : ''}>Piernas</option>
                            <option value="Hombros" ${ej.grupo_muscular === 'Hombros' ? 'selected' : ''}>Hombros</option>
                            <option value="Brazos" ${ej.grupo_muscular === 'Brazos' ? 'selected' : ''}>Brazos</option>
                            <option value="Core" ${ej.grupo_muscular === 'Core' ? 'selected' : ''}>Core</option>
                            <option value="Cardio" ${ej.grupo_muscular === 'Cardio' ? 'selected' : ''}>Cardio</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Descripcion</label>
                    <textarea name="descripcion" rows="3">${escapeHtml(ej.descripcion || '')}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Dificultad</label>
                        <select name="dificultad">
                            <option value="Principiante" ${ej.dificultad === 'Principiante' ? 'selected' : ''}>Principiante</option>
                            <option value="Intermedio" ${ej.dificultad === 'Intermedio' ? 'selected' : ''}>Intermedio</option>
                            <option value="Avanzado" ${ej.dificultad === 'Avanzado' ? 'selected' : ''}>Avanzado</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Lugar</label>
                        <select name="tipo_lugar">
                            <option value="Ambos" ${ej.tipo_lugar === 'Ambos' ? 'selected' : ''}>Ambos</option>
                            <option value="Hogar" ${ej.tipo_lugar === 'Hogar' ? 'selected' : ''}>Hogar</option>
                            <option value="Gimnasio" ${ej.tipo_lugar === 'Gimnasio' ? 'selected' : ''}>Gimnasio</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Foto del Ejercicio</label>
                    <div class="file-upload">
                        <input type="file" name="imagen" accept="image/*" id="inputImagenEditar" onchange="previewImagen(this, 'previewImgEditar')">
                        <label for="inputImagenEditar"><i class="fas fa-camera"></i> Seleccionar imagen</label>
                        <img id="previewImgEditar" class="preview-img" src="${ej.imagen_ejercicio ? API_URL + '../' + ej.imagen_ejercicio : ''}">
                    </div>
                </div>
                <div class="form-group">
                    <label>URL Video</label>
                    <input type="url" name="video_url" value="${escapeHtml(ej.video_url || '')}">
                </div>
                <input type="hidden" name="id_usuario" value="${state.usuario.id_usuario}">
                <input type="hidden" name="imagen_actual" value="${escapeHtml(ej.imagen_ejercicio || '')}">
                <button type="submit" class="btn-primary btn-block"><i class="fas fa-save"></i> Actualizar</button>
            </form>`;
        
        document.getElementById('modalEditarEjercicio').style.display = 'flex';
    } catch (e) {
        mostrarNotificacion('Error al cargar ejercicio', 'error');
    }
}

async function actualizarEjercicio(e, id) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const formData = new FormData(e.target);
        const res = await api.put(`ejercicios/${id}`, formData);
        if (res.success) {
            cerrarModal('modalEditarEjercicio');
            cargarEjercicios();
            mostrarNotificacion('Ejercicio actualizado', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al actualizar', 'error');
    }
}

async function eliminarEjercicio(id) {
    if (!confirm('¿Eliminar este ejercicio?')) return;
    try {
                const res = await api.delete(`ejercicios/${id}?id_usuario=${state.usuario.id_usuario}`);
        if (res.success) {
            cargarEjercicios();
            mostrarNotificacion('Ejercicio eliminado', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al eliminar', 'error');
    }
}

// ==================== RUTINAS ====================
async function cargarVistaRutinas() {
    const app = document.getElementById('app');
    app.innerHTML = components.navbar(state.usuario) + `
    <div class="main-container">
        <main class="main-content">
            <div class="header-actions">
                <h2><i class="fas fa-list"></i> Mis Rutinas</h2>
                <button onclick="mostrarFormRutina()" class="btn-primary">
                    <i class="fas fa-plus"></i> Nueva Rutina
                </button>
            </div>
            <div id="listaRutinas" class="rutinas-container"></div>
        </main>
    </div>
    
    ${modalRutina()}
    ${modalAgregarEjercicioRutina()}
    ${modalVideo()}`;
    
    cargarRutinas();
}

function modalRutina() {
    return `
    <div id="modalRutina" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-plus-circle"></i> Nueva Rutina</h3>
                <button onclick="cerrarModal('modalRutina')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="formRutina" onsubmit="guardarRutina(event)">
                    <div class="form-group">
                        <label>Nombre de la Rutina</label>
                        <input type="text" name="nombre_rutina" required placeholder="Ej: Rutina de Pecho">
                    </div>
                    <div class="form-group">
                        <label>Descripcion</label>
                        <textarea name="descripcion" rows="2" placeholder="Descripcion opcional"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Dia de la Semana</label>
                        <select name="dia_semana" required>
                            <option value="Lunes">Lunes</option>
                            <option value="Martes">Martes</option>
                            <option value="Miercoles">Miercoles</option>
                            <option value="Jueves">Jueves</option>
                            <option value="Viernes">Viernes</option>
                            <option value="Sabado">Sabado</option>
                            <option value="Domingo">Domingo</option>
                        </select>
                    </div>
                    <input type="hidden" name="id_usuario" value="${state.usuario.id_usuario}">
                    <button type="submit" class="btn-primary btn-block"><i class="fas fa-save"></i> Crear Rutina</button>
                </form>
            </div>
        </div>
    </div>`;
}

function modalAgregarEjercicioRutina() {
    return `
    <div id="modalAgregarEjercicio" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-dumbbell"></i> Agregar Ejercicio a Rutina</h3>
                <button onclick="cerrarModal('modalAgregarEjercicio')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="formAgregarEjercicio" onsubmit="guardarEjercicioRutina(event)">
                    <div class="form-group">
                        <label>Ejercicio</label>
                        <select name="id_ejercicio" id="selectEjercicio" required>
                            <option value="">Selecciona un ejercicio</option>
                        </select>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Series</label>
                            <input type="number" name="series" value="3" min="1" required>
                        </div>
                        <div class="form-group">
                            <label>Repeticiones</label>
                            <input type="number" name="repeticiones" value="10" min="1" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Peso Sugerido (kg)</label>
                            <input type="number" step="0.1" name="peso_sugerido" value="0">
                        </div>
                        <div class="form-group">
                            <label>Descanso (seg)</label>
                            <input type="number" name="descanso_segundos" value="60" min="0">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Orden</label>
                        <input type="number" name="orden" value="1" min="1" required>
                    </div>
                    <input type="hidden" name="id_rutina" id="idRutinaActual">
                    <input type="hidden" name="action" value="agregar_ejercicio">
                    <button type="submit" class="btn-primary btn-block"><i class="fas fa-plus"></i> Agregar a Rutina</button>
                </form>
            </div>
        </div>
    </div>`;
}

function modalVideo() {
    return components.modal('modalVideo', 'Video', `<div id="modalVideoContent"></div>`);
}

function mostrarVideo(url) {
    const modalContent = document.getElementById('modalVideoContent');
    if (!modalContent) return;

    const embedUrl = obtenerEmbedVideo(url);
    if (embedUrl) {
        modalContent.innerHTML = `
            <div class="video-wrapper">
                <iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
            </div>`;
    } else {
        modalContent.innerHTML = `
            <p>Este video no se puede reproducir en el modal.</p>
            <a href="${url}" target="_blank" rel="noopener noreferrer">Abrir en una nueva pestaña</a>`;
    }
    document.getElementById('modalVideo').style.display = 'flex';
}

function obtenerEmbedVideo(url) {
    if (!url) return null;
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]+)/);
    if (youtubeMatch) {
        return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
        return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return null;
}

async function cargarRutinas() {
    const container = document.getElementById('listaRutinas');
    
    try {
        const rutinas = await api.get(`rutinas?id_usuario=${state.usuario.id_usuario}`);
        
        if (!rutinas.length) {
            container.innerHTML = '<p class="empty-state">No tienes rutinas creadas. Crea tu primera rutina!</p>';
            return;
        }
        
        container.innerHTML = '';
        for (const rutina of rutinas) {
            const detalle = await api.get(`rutinas/${rutina.id_rutina}?detalle=1`);
            
            const rutinaCard = document.createElement('div');
            rutinaCard.className = 'rutina-card';
            rutinaCard.innerHTML = `
                <div class="rutina-header">
                    <div>
                        <h4>${rutina.nombre_rutina}</h4>
                        <span class="rutina-dia">${rutina.dia_semana}</span>
                        <span class="rutina-ejercicios">${rutina.total_ejercicios} ejercicios</span>
                    </div>
                    <div class="rutina-actions">
                        <button onclick="mostrarAgregarEjercicio(${rutina.id_rutina})" class="btn-icon" title="Agregar ejercicio"><i class="fas fa-plus"></i></button>
                        <button onclick="eliminarRutina(${rutina.id_rutina})" class="btn-icon danger" title="Eliminar rutina"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                <p class="rutina-descripcion">${rutina.descripcion || 'Sin descripcion'}</p>
                <div class="rutina-ejercicios-lista">
                    ${detalle.length ? detalle.map(ej => `
                        <div class="ejercicio-rutina-item">
                            <img src="${ej.imagen_ejercicio ? API_URL + '../' + ej.imagen_ejercicio : 'app/assets/images/default-exercise.png'}" class="ejercicio-mini">
                            <div class="ejercicio-rutina-info">
                                <h5>${ej.ejercicio_nombre}</h5>
                                <p>${ej.series} series x ${ej.repeticiones} reps | ${ej.peso_sugerido}kg | ${ej.descanso_segundos}s descanso</p>
                            </div>
                            <div class="rutina-item-actions">
                                ${ej.video_url ? `<button onclick="mostrarVideo('${ej.video_url.replace(/'/g, "\\'")}')" class="btn-icon" title="Ver video"><i class="fas fa-play"></i></button>` : ''}
                                <button onclick="eliminarEjercicioRutina(${ej.id_rutina_ejercicio}, ${rutina.id_rutina})" class="btn-icon danger btn-sm" title="Eliminar ejercicio"><i class="fas fa-times"></i></button>
                            </div>
                        </div>
                    `).join('') : '<p class="empty-state-small">Sin ejercicios</p>'}
                </div>
            `;
            container.appendChild(rutinaCard);
        }
    } catch (e) {
        container.innerHTML = '<p class="error">Error al cargar rutinas</p>';
    }
}

function mostrarFormRutina() {
    document.getElementById('modalRutina').style.display = 'flex';
}

async function guardarRutina(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
        const res = await api.post('rutinas', formData);
        if (res.success) {
            cerrarModal('modalRutina');
            e.target.reset();
            cargarRutinas();
            mostrarNotificacion('Rutina creada', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al crear rutina', 'error');
    }
}

async function mostrarAgregarEjercicio(idRutina) {
    document.getElementById('idRutinaActual').value = idRutina;
    
    try {
        const ejercicios = await api.get(`ejercicios?id_usuario=${state.usuario.id_usuario}`);
        const select = document.getElementById('selectEjercicio');
        select.innerHTML = '<option value="">Selecciona un ejercicio</option>' + 
            ejercicios.map(ej => `<option value="${ej.id_ejercicio}">${ej.nombre} (${ej.grupo_muscular})</option>`).join('');
        
        document.getElementById('modalAgregarEjercicio').style.display = 'flex';
    } catch (e) {
        mostrarNotificacion('Error al cargar ejercicios', 'error');
    }
}

async function guardarEjercicioRutina(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
        const res = await api.post('rutinas', formData);
        if (res.success) {
            cerrarModal('modalAgregarEjercicio');
            e.target.reset();
            cargarRutinas();
            mostrarNotificacion('Ejercicio agregado a rutina', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al agregar ejercicio', 'error');
    }
}

async function eliminarRutina(id) {
    if (!confirm('¿Eliminar esta rutina? Se eliminaran todos sus ejercicios asociados.')) return;
    try {
        const res = await api.delete(`rutinas/${id}`);
        if (res.success) {
            cargarRutinas();
            mostrarNotificacion('Rutina eliminada', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al eliminar', 'error');
    }
}

async function eliminarEjercicioRutina(idRutinaEjercicio, idRutina) {
    if (!confirm('¿Eliminar este ejercicio de la rutina?')) return;
    try {
        const res = await api.delete(`rutinas/${idRutinaEjercicio}?tipo=ejercicio`);
        if (res.success) {
            cargarRutinas();
            mostrarNotificacion('Ejercicio eliminado de la rutina', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al eliminar', 'error');
    }
}

// ==================== SEGUIMIENTO ====================
async function cargarVistaSeguimiento() {
    const app = document.getElementById('app');
    app.innerHTML = components.navbar(state.usuario) + `
    <div class="main-container">
        <main class="main-content">
            <h2><i class="fas fa-clipboard-check"></i> Registrar Entrenamiento</h2>
            <div id="rutinasHoy" class="seguimiento-container"></div>
        </main>
    </div>
    
    ${modalSeguimiento()}`;
    
    cargarRutinasParaSeguimiento();
}

function modalSeguimiento() {
    return `
    <div id="modalSeguimiento" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-check-circle"></i> Registrar Ejercicio</h3>
                <button onclick="cerrarModal('modalSeguimiento')" class="btn-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="formSeguimiento" onsubmit="guardarSeguimiento(event)">
                    <div class="form-group">
                        <label>Ejercicio</label>
                        <input type="text" id="nombreEjercicioSeguimiento" disabled class="form-disabled">
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Series Completadas</label>
                            <input type="number" name="series_completadas" min="0" required>
                        </div>
                        <div class="form-group">
                            <label>Repeticiones Completadas</label>
                            <input type="number" name="repeticiones_completadas" min="0" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Peso Usado (kg)</label>
                            <input type="number" step="0.1" name="peso_usado" required>
                        </div>
                        <div class="form-group">
                            <label>Tiempo (segundos)</label>
                            <input type="number" name="tiempo_duracion_segundos" min="0" value="0">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Satisfaccion (1-5)</label>
                        <select name="satisfaccion" required>
                            <option value="5">5 - Excelente</option>
                            <option value="4">4 - Muy bueno</option>
                            <option value="3">3 - Bueno</option>
                            <option value="2">2 - Regular</option>
                            <option value="1">1 - Malo</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Notas</label>
                        <textarea name="notas" rows="2" placeholder="Notas opcionales..."></textarea>
                    </div>
                    <input type="hidden" name="id_usuario" value="${state.usuario.id_usuario}">
                    <input type="hidden" name="id_rutina_ejercicio" id="idRutinaEjercicioSeguimiento">
                    <input type="hidden" name="fecha_realizacion" id="fechaSeguimiento">
                    <button type="submit" class="btn-primary btn-block"><i class="fas fa-save"></i> Registrar</button>
                </form>
            </div>
        </div>
    </div>`;
}

async function cargarRutinasParaSeguimiento() {
    const container = document.getElementById('rutinasHoy');
    const diaSemana = ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'][new Date().getDay()];
    
    try {
        const rutinas = await api.get(`rutinas?id_usuario=${state.usuario.id_usuario}`);
        const rutinasHoy = rutinas.filter(r => r.dia_semana === diaSemana);
        
        if (!rutinasHoy.length) {
            container.innerHTML = `<div class="card"><p class="empty-state">No tienes rutinas para ${diaSemana}. <a href="#rutinas">Crea una rutina</a></p></div>`;
            return;
        }
        
        container.innerHTML = '';
        for (const rutina of rutinasHoy) {
            const detalle = await api.get(`rutinas/${rutina.id_rutina}?detalle=1`);
            
            const rutinaSection = document.createElement('div');
            rutinaSection.className = 'card rutina-seguimiento';
            rutinaSection.innerHTML = `
                <h3><i class="fas fa-calendar-day"></i> ${rutina.nombre_rutina}</h3>
                <div class="ejercicios-seguimiento-lista">
                    ${detalle.map(ej => `
                        <div class="ejercicio-seguimiento-item">
                            <img src="${ej.imagen_ejercicio ? API_URL + '../' + ej.imagen_ejercicio : 'app/assets/images/default-exercise.png'}" class="ejercicio-mini">
                            <div class="ejercicio-seguimiento-info">
                                <h5>${ej.ejercicio_nombre}</h5>
                                <p>Meta: ${ej.series} x ${ej.repeticiones} | ${ej.peso_sugerido}kg</p>
                            </div>
                            <button onclick="mostrarFormSeguimiento(${ej.id_rutina_ejercicio}, '${ej.ejercicio_nombre}')" class="btn-primary btn-sm">
                                <i class="fas fa-check"></i> Registrar
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
            container.appendChild(rutinaSection);
        }
    } catch (e) {
        container.innerHTML = '<p class="error">Error al cargar rutinas</p>';
    }
}

function mostrarFormSeguimiento(idRutinaEjercicio, nombreEjercicio) {
    document.getElementById('idRutinaEjercicioSeguimiento').value = idRutinaEjercicio;
    document.getElementById('nombreEjercicioSeguimiento').value = nombreEjercicio;
    document.getElementById('fechaSeguimiento').value = new Date().toISOString().split('T')[0];
    document.getElementById('modalSeguimiento').style.display = 'flex';
}

async function guardarSeguimiento(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
        const res = await api.post('seguimiento', formData);
        if (res.success) {
            cerrarModal('modalSeguimiento');
            e.target.reset();
            cargarRutinasParaSeguimiento();
            mostrarNotificacion('Entrenamiento registrado!', 'success');
        } else {
            mostrarNotificacion(res.message, 'error');
        }
    } catch (e) {
        mostrarNotificacion('Error al registrar', 'error');
    }
}

// ==================== ESTADISTICAS ====================
async function cargarVistaEstadisticas() {
    const app = document.getElementById('app');
    app.innerHTML = components.navbar(state.usuario) + `
    <div class="main-container">
        <main class="main-content">
            <h2><i class="fas fa-chart-bar"></i> Estadisticas de Rendimiento</h2>
            
            <div class="stats-grid">
                <div class="card">
                    <h3><i class="fas fa-weight"></i> Progreso de Peso por Ejercicio</h3>
                    <div class="form-group">
                        <select id="selectEjercicioStats" onchange="cargarGraficoProgreso()" class="select-full">
                            <option value="">Selecciona un ejercicio</option>
                        </select>
                    </div>
                    <canvas id="chartProgreso"></canvas>
                </div>
                
                <div class="card">
                    <h3><i class="fas fa-calendar-week"></i> Resumen Semanal</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Desde</label>
                            <input type="date" id="fechaInicioStats" onchange="cargarEstadisticasSemanales()">
                        </div>
                        <div class="form-group">
                            <label>Hasta</label>
                            <input type="date" id="fechaFinStats" onchange="cargarEstadisticasSemanales()">
                        </div>
                    </div>
                    <canvas id="chartSemanalStats"></canvas>
                </div>
                
                <div class="card full-width">
                    <h3><i class="fas fa-history"></i> Historial Completo</h3>
                    <div id="tablaHistorial" class="table-responsive"></div>
                </div>
            </div>
        </main>
    </div>`;
    
    // Setear fechas por defecto
    const hoy = new Date();
    const hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);
    
    document.getElementById('fechaInicioStats').value = hace7Dias.toISOString().split('T')[0];
    document.getElementById('fechaFinStats').value = hoy.toISOString().split('T')[0];
    
    await cargarDatosEstadisticas();
}

async function cargarDatosEstadisticas() {
    try {
        // Cargar ejercicios para el select
        const ejercicios = await api.get(`ejercicios?id_usuario=${state.usuario.id_usuario}`);
        const select = document.getElementById('selectEjercicioStats');
        select.innerHTML = '<option value="">Selecciona un ejercicio</option>' + 
            ejercicios.map(ej => `<option value="${ej.id_ejercicio}">${ej.nombre}</option>`).join('');
        
        // Cargar historial
        await cargarHistorial();
        
        // Cargar estadisticas semanales
        await cargarEstadisticasSemanales();
    } catch (e) {
        mostrarNotificacion('Error al cargar estadisticas', 'error');
    }
}

async function cargarGraficoProgreso() {
    const idEjercicio = document.getElementById('selectEjercicioStats').value;
    if (!idEjercicio) return;
    
    try {
        const data = await api.get(`seguimiento?id_usuario=${state.usuario.id_usuario}&id_ejercicio=${idEjercicio}`);
        
        const ctx = document.getElementById('chartProgreso').getContext('2d');
        
        if (window.chartProgreso) window.chartProgreso.destroy();
        
        window.chartProgreso = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.fecha_realizacion),
                datasets: [{
                    label: 'Peso Usado (kg)',
                    data: data.map(d => d.peso_usado),
                    borderColor: '#8B0000',
                    backgroundColor: 'rgba(139, 0, 0, 0.1)',
                    tension: 0.3,
                    fill: true
                }, {
                    label: 'Repeticiones',
                    data: data.map(d => d.repeticiones_completadas),
                    borderColor: '#1a1a2e',
                    backgroundColor: 'rgba(26, 26, 46, 0.1)',
                    tension: 0.3,
                    fill: true,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                interaction: { mode: 'index', intersect: false },
                scales: {
                    y: { beginAtZero: true, title: { display: true, text: 'Peso (kg)' } },
                    y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Reps' } }
                }
            }
        });
    } catch (e) {
        console.error('Error cargando progreso:', e);
    }
}

async function cargarEstadisticasSemanales() {
    const fechaInicio = document.getElementById('fechaInicioStats').value;
    const fechaFin = document.getElementById('fechaFinStats').value;
    
    if (!fechaInicio || !fechaFin) return;
    
    try {
        const data = await api.get(`seguimiento?tipo=estadisticas&id_usuario=${state.usuario.id_usuario}&fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`);
        
        const ctx = document.getElementById('chartSemanalStats').getContext('2d');
        
        if (window.chartSemanalStats) window.chartSemanalStats.destroy();
        
        window.chartSemanalStats = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.fecha),
                datasets: [{
                    label: 'Ejercicios',
                    data: data.map(d => d.total_ejercicios),
                    backgroundColor: '#8B0000',
                    borderRadius: 6
                }, {
                    label: 'Series',
                    data: data.map(d => d.total_series),
                    backgroundColor: '#1a1a2e',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true } }
            }
        });
    } catch (e) {
        console.error('Error cargando estadisticas semanales:', e);
    }
}

async function cargarHistorial() {
    try {
        const data = await api.get(`seguimiento?id_usuario=${state.usuario.id_usuario}`);
        const tabla = document.getElementById('tablaHistorial');
        
        tabla.innerHTML = data.length ? `
            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Ejercicio</th>
                        <th>Series</th>
                        <th>Reps</th>
                        <th>Peso</th>
                        <th>Tiempo</th>
                        <th>Satisfaccion</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(s => `
                        <tr>
                            <td>${s.fecha_realizacion}</td>
                            <td>${s.ejercicio_nombre}</td>
                            <td>${s.series_completadas}</td>
                            <td>${s.repeticiones_completadas}</td>
                            <td>${s.peso_usado}kg</td>
                            <td>${Math.round(s.tiempo_duracion_segundos / 60)}min</td>
                            <td>${'⭐'.repeat(s.satisfaccion)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        ` : '<p class="empty-state">Sin historial registrado</p>';
    } catch (e) {
        console.error('Error cargando historial:', e);
    }
}

// ==================== INICIALIZAR ====================
window.addEventListener('hashchange', () => {
    const vista = window.location.hash.replace('#', '') || 'login';
    router.navegar(vista);
});

window.addEventListener('DOMContentLoaded', () => {
    const vista = window.location.hash.replace('#', '') || (state.usuario ? 'dashboard' : 'login');
    router.navegar(vista);
});