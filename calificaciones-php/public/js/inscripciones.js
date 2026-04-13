;(function () {
  const Session = window.CalificacionesSession
  if (!Session) {
    throw new Error('session.js debe cargarse antes')
  }

  const getApiBase = () => {
    const base = window.__CALIFICACIONES_API_BASE__
    if (!base || typeof base !== 'string') {
      throw new Error('API base no configurada')
    }
    return base.replace(/\/$/, '')
  }

  const authHeaders = () => {
    const token = Session.getToken()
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
      if (data && typeof data === 'object' && typeof data.error === 'string') {
        return data.error
      }
    } catch {
      /* ignorar */
    }
    return response.statusText || 'Error ' + response.status
  }

  const selAlumno = document.getElementById('ins-id-alumno')
  const selGrado = document.getElementById('ins-id-grado')
  const chkActivo = document.getElementById('ins-activo')
  const formInscripcion = document.getElementById('form-inscripcion')
  const formStatus = document.getElementById('form-status')
  const tablaBody = document.getElementById('tabla-inscripciones')
  const linkCerrar = document.getElementById('link-cerrar-sesion')

  const llenarSelect = (select, placeholder, items, valueKey, labelFn) => {
    select.innerHTML = ''
    const opt0 = document.createElement('option')
    opt0.value = ''
    opt0.textContent = placeholder
    select.appendChild(opt0)
    for (const item of items) {
      const opt = document.createElement('option')
      opt.value = String(item[valueKey])
      opt.textContent = labelFn(item)
      select.appendChild(opt)
    }
  }

  const cargarCatalogos = async () => {
    const res = await fetch(getApiBase() + '/api/alumnos-grado/catalogos', {
      headers: authHeaders()
    })
    if (res.status === 401) {
      irALogin()
      throw new Error('Sesión')
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res))
    }
    return res.json()
  }

  const cargarLista = async () => {
    const res = await fetch(getApiBase() + '/api/alumnos-grado', {
      headers: authHeaders()
    })
    if (res.status === 401) {
      irALogin()
      throw new Error('Sesión')
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res))
    }
    return res.json()
  }

  const renderTabla = (filas) => {
    tablaBody.innerHTML = ''
    if (!filas.length) {
      const tr = document.createElement('tr')
      tr.innerHTML =
        '<td colspan="6" class="px-4 py-6 text-center text-slate-500">No hay inscripciones. Usa el formulario superior.</td>'
      tablaBody.appendChild(tr)
      return
    }

    for (const row of filas) {
      const tr = document.createElement('tr')
      tr.className = 'hover:bg-slate-50'
      const gradoTxt = (row.codigoGrado || '') + (row.nombreGrado ? ' — ' + row.nombreGrado : '')
      tr.innerHTML =
        '<td class="px-4 py-3 font-mono text-xs">' +
        escapeHtml(row.idAlumno || '') +
        '</td>' +
        '<td class="px-4 py-3">' +
        escapeHtml(row.nombreCompleto || '') +
        '</td>' +
        '<td class="px-4 py-3">' +
        escapeHtml(gradoTxt) +
        '</td>' +
        '<td class="px-4 py-3">' +
        (row.activo ? 'Sí' : 'No') +
        '</td>' +
        '<td class="px-4 py-3">' +
        escapeHtml(row.estatusAlumno || '') +
        '</td>' +
        '<td class="px-4 py-3">' +
        '<button type="button" class="mr-2 text-indigo-600 hover:underline" data-action="editar" data-id-alumno="' +
        escapeAttr(row.idAlumno) +
        '" data-id-grado="' +
        row.idGrado +
        '" data-activo="' +
        (row.activo ? '1' : '0') +
        '">Editar</button>' +
        '<button type="button" class="text-red-600 hover:underline" data-action="eliminar" data-id="' +
        row.id +
        '">Eliminar</button>' +
        '</td>'
      tablaBody.appendChild(tr)
    }

    tablaBody.querySelectorAll('button[data-action="eliminar"]').forEach((btn) => {
      btn.addEventListener('click', handleEliminar)
    })
    tablaBody.querySelectorAll('button[data-action="editar"]').forEach((btn) => {
      btn.addEventListener('click', handleEditar)
    })
  }

  const escapeHtml = (s) => {
    const d = document.createElement('div')
    d.textContent = s
    return d.innerHTML
  }

  const escapeAttr = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

  const refrescarTodo = async () => {
    formStatus.textContent = ''
    try {
      const catalogos = await cargarCatalogos()
      llenarSelect(selAlumno, '— Elige alumno —', catalogos.alumnosActivos || [], 'idAlumno', (a) =>
        a.idAlumno + ' — ' + (a.nombreCompleto || '')
      )
      llenarSelect(selGrado, '— Elige grado —', catalogos.grados || [], 'id', (g) =>
        (g.codigo || '') + ' — ' + (g.nombre || '')
      )
      const lista = await cargarLista()
      renderTabla(Array.isArray(lista) ? lista : [])
    } catch (e) {
      formStatus.textContent = e.message || String(e)
      tablaBody.innerHTML =
        '<tr><td colspan="6" class="px-4 py-6 text-center text-red-600">Error al cargar datos.</td></tr>'
    }
  }

  const handleEditar = (ev) => {
    const btn = ev.currentTarget
    const idAlumno = btn.getAttribute('data-id-alumno')
    const idGrado = btn.getAttribute('data-id-grado')
    const activo = btn.getAttribute('data-activo') === '1'
    if (idAlumno) {
      selAlumno.value = idAlumno
    }
    if (idGrado) {
      selGrado.value = idGrado
    }
    chkActivo.checked = activo
    formStatus.textContent = 'Formulario cargado para actualizar. Pulsa Guardar.'
    selAlumno.focus()
  }

  const handleEliminar = async (ev) => {
    const btn = ev.currentTarget
    const id = btn.getAttribute('data-id')
    if (!id || !window.confirm('¿Eliminar esta inscripción? El alumno dejará de tener grado asignado.')) {
      return
    }
    formStatus.textContent = 'Eliminando…'
    try {
      const res = await fetch(getApiBase() + '/api/alumnos-grado/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: authHeaders()
      })
      if (res.status === 401) {
        irALogin()
        return
      }
      if (!res.ok) {
        formStatus.textContent = await parseErrorMessage(res)
        return
      }
      formStatus.textContent = 'Inscripción eliminada.'
      await refrescarTodo()
    } catch (e) {
      formStatus.textContent = e.message || String(e)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const idAlumno = selAlumno.value.trim()
    const idGrado = Number(selGrado.value)
    if (!idAlumno) {
      formStatus.textContent = 'Elige un alumno.'
      return
    }
    if (!Number.isInteger(idGrado) || idGrado < 1) {
      formStatus.textContent = 'Elige un grado.'
      return
    }
    formStatus.textContent = 'Guardando…'
    try {
      const res = await fetch(getApiBase() + '/api/alumnos-grado', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          idAlumno,
          idGrado,
          activo: chkActivo.checked
        })
      })
      if (res.status === 401) {
        irALogin()
        return
      }
      if (!res.ok) {
        formStatus.textContent = await parseErrorMessage(res)
        return
      }
      formStatus.textContent = 'Guardado correctamente.'
      await refrescarTodo()
    } catch (e) {
      formStatus.textContent = e.message || String(e)
    }
  }

  formInscripcion.addEventListener('submit', handleSubmit)
  if (linkCerrar) {
    linkCerrar.addEventListener('click', (e) => {
      e.preventDefault()
      irALogin()
    })
  }

  refrescarTodo()
})()
