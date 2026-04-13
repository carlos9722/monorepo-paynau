;(function () {
  const Session = window.CalificacionesSession
  if (!Session) {
    throw new Error('session.js debe cargarse antes que calificaciones.js')
  }

  const CALIF_MIN = 0
  const CALIF_MAX = 10

  const getApiBase = () => {
    const base = window.__CALIFICACIONES_API_BASE__
    if (!base || typeof base !== 'string') {
      throw new Error('API base no configurada')
    }
    return base.replace(/\/$/, '')
  }

  const getToken = () => Session.getToken()
  const setToken = (token) => Session.setToken(token)

  const authHeaders = () => {
    const token = getToken()
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    }
    if (token) {
      headers.Authorization = 'Bearer ' + token
    }
    return headers
  }

  const irALogin = () => {
    Session.clearSession()
    window.location.replace('login.php')
  }

  const parseErrorMessage = async (response) => {
    try {
      const data = await response.json()
      if (data && typeof data === 'object') {
        if (typeof data.error === 'string') {
          return data.error
        }
        if (typeof data.message === 'string') {
          return data.message
        }
        if (typeof data.title === 'string') {
          return data.title
        }
      }
    } catch {
      /* ignorar */
    }
    return response.statusText || 'Error ' + response.status
  }

  /** @type {{ idAlumno: string, mes: number } | null} */
  let contextoBusqueda = null

  const formBusqueda = document.getElementById('form-busqueda')
  const busquedaStatus = document.getElementById('busqueda-status')
  const tablaBody = document.getElementById('tabla-reticula-body')
  const linkCerrarSesion = document.getElementById('link-cerrar-sesion')

  const setText = (el, text) => {
    el.textContent = text
  }

  const validarCalificacion = (valor) => {
    if (valor === '' || valor === null || valor === undefined) {
      return { ok: false, motivo: 'vacío' }
    }
    const n = Number(valor)
    if (Number.isNaN(n)) {
      return { ok: false, motivo: 'no numérico' }
    }
    if (n < CALIF_MIN || n > CALIF_MAX) {
      return { ok: false, motivo: 'debe estar entre ' + CALIF_MIN + ' y ' + CALIF_MAX }
    }
    return { ok: true, valor: n }
  }

  const cargarReticula = async (idAlumno, mes) => {
    const params = new URLSearchParams({
      idAlumno: idAlumno,
      mes: String(mes)
    })
    const res = await fetch(getApiBase() + '/api/calificaciones/reticula?' + params.toString(), {
      method: 'GET',
      headers: authHeaders()
    })
    if (res.status === 401) {
      setToken(null)
      throw new Error('Sesión expirada o no válida.')
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res))
    }
    return res.json()
  }

  const renderizarFilas = (filas) => {
    tablaBody.innerHTML = ''
    if (!filas.length) {
      const tr = document.createElement('tr')
      tr.innerHTML =
        '<td colspan="4" class="px-4 py-6 text-center text-slate-500">Sin filas. Comprueba inscripción a grado, que el alumno esté activo y que existan materias.</td>'
      tablaBody.appendChild(tr)
      return
    }

    for (const fila of filas) {
      const tr = document.createElement('tr')
      tr.className = 'hover:bg-slate-50'
      const nombre = escapeHtml(fila.nombreMateria ?? '')
      const gradoTxt = escapeHtml(
        (fila.codigoGrado ? fila.codigoGrado + ' — ' : '') + (fila.nombreGrado ?? '')
      )
      const valInicial =
        fila.calificacion !== null && fila.calificacion !== undefined
          ? String(fila.calificacion)
          : ''
      const idMateria = fila.idMateria
      const { idAlumno, mes } = contextoBusqueda

      tr.innerHTML =
        '<td class="px-4 py-3 font-medium text-slate-800">' +
        nombre +
        '</td>' +
        '<td class="px-4 py-3 text-slate-600">' +
        gradoTxt +
        '</td>' +
        '<td class="px-4 py-3">' +
        '<input type="number" min="0" max="10" step="0.01" inputmode="decimal" ' +
        'class="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" ' +
        'aria-label="Calificación para ' +
        nombre +
        '" ' +
        'data-id-alumno="' +
        escapeAttr(idAlumno) +
        '" data-id-materia="' +
        idMateria +
        '" data-mes="' +
        mes +
        '" value="' +
        escapeAttr(valInicial) +
        '" />' +
        '</td>' +
        '<td class="px-4 py-3 text-xs text-slate-500" data-role="save-status"></td>'

      tablaBody.appendChild(tr)
    }

    tablaBody.querySelectorAll('input[type="number"]').forEach((input) => {
      input.addEventListener('change', handleCalificacionCommit)
      input.addEventListener('blur', handleCalificacionCommit)
    })
  }

  const escapeHtml = (s) => {
    const d = document.createElement('div')
    d.textContent = s
    return d.innerHTML
  }

  const escapeAttr = (s) => {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  const handleBusquedaSubmit = async (event) => {
    event.preventDefault()
    if (!getToken()) {
      irALogin()
      return
    }

    const idAlumno = document.getElementById('filtro-id-alumno').value.trim()
    const mes = Number(document.getElementById('filtro-mes').value)

    if (!idAlumno) {
      setText(busquedaStatus, 'El ID de alumno es obligatorio.')
      return
    }
    if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
      setText(busquedaStatus, 'Mes inválido.')
      return
    }

    contextoBusqueda = { idAlumno, mes }
    setText(busquedaStatus, 'Cargando…')

    try {
      const filas = await cargarReticula(idAlumno, mes)
      renderizarFilas(Array.isArray(filas) ? filas : [])
      setText(busquedaStatus, filas.length ? filas.length + ' materia(s).' : 'Sin filas.')
    } catch (err) {
      contextoBusqueda = null
      const msg = err.message || String(err)
      setText(busquedaStatus, msg)
      if (msg.indexOf('Sesión') !== -1) {
        window.setTimeout(irALogin, 800)
        return
      }
      tablaBody.innerHTML =
        '<tr><td colspan="4" class="px-4 py-6 text-center text-red-600">Error al cargar.</td></tr>'
    }
  }

  /** @param {Event} event */
  const handleCalificacionCommit = async (event) => {
    const input = event.target
    if (!(input instanceof HTMLInputElement)) {
      return
    }

    const idAlumno = input.dataset.idAlumno
    const idMateria = Number(input.dataset.idMateria)
    const mes = Number(input.dataset.mes)
    const fila = input.closest('tr')
    const statusCell = fila ? fila.querySelector('[data-role="save-status"]') : null

    if (input.dataset.saving === '1') {
      return
    }

    const v = validarCalificacion(input.value.trim())
    if (!v.ok) {
      if (statusCell) {
        setText(statusCell, v.motivo === 'vacío' ? '' : v.motivo)
      }
      return
    }

    const clave = idAlumno + '|' + idMateria + '|' + mes + '|' + v.valor
    if (input.dataset.lastSent === clave) {
      return
    }

    if (!getToken()) {
      irALogin()
      return
    }

    if (statusCell) {
      setText(statusCell, 'Guardando…')
    }

    input.dataset.saving = '1'
    try {
      const res = await fetch(getApiBase() + '/api/calificaciones', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          idAlumno,
          idMateria,
          mes,
          calificacion: v.valor
        })
      })

      if (res.status === 401) {
        setToken(null)
        if (statusCell) {
          setText(statusCell, 'Sesión expirada')
        }
        window.setTimeout(irALogin, 600)
        return
      }

      if (!res.ok) {
        if (statusCell) {
          setText(statusCell, await parseErrorMessage(res))
        }
        return
      }

      input.dataset.lastSent = clave
      if (statusCell) {
        setText(statusCell, 'Guardado')
      }
    } catch (err) {
      if (statusCell) {
        setText(statusCell, 'Red')
      }
    } finally {
      delete input.dataset.saving
    }
  }

  const handleCerrarSesionClick = (event) => {
    event.preventDefault()
    irALogin()
  }

  formBusqueda.addEventListener('submit', handleBusquedaSubmit)
  if (linkCerrarSesion) {
    linkCerrarSesion.addEventListener('click', handleCerrarSesionClick)
  }
})()
