using CalificacionesApi.Models;
using CalificacionesApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CalificacionesApi.Controllers;

[Authorize]
[ApiController]
[Route("api/alumnos-grado")]
public sealed class AlumnoGradosController : ControllerBase
{
    private readonly IAlumnoGradoService _service;

    public AlumnoGradosController(IAlumnoGradoService service)
    {
        _service = service;
    }

    [HttpGet("catalogos")]
    [ProducesResponseType(typeof(CatalogosAlumnoGradoResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<CatalogosAlumnoGradoResponse>> GetCatalogos(
        CancellationToken cancellationToken)
    {
        var data = await _service.GetCatalogosAsync(cancellationToken).ConfigureAwait(false);
        return Ok(data);
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<AlumnoGradoListItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<AlumnoGradoListItemDto>>> Listar(
        CancellationToken cancellationToken)
    {
        var data = await _service.ListarAsync(cancellationToken).ConfigureAwait(false);
        return Ok(data);
    }

    [HttpPost]
    [HttpPut]
    [ProducesResponseType(typeof(AlumnoGradoListItemDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AlumnoGradoListItemDto>> Upsert(
        [FromBody] AlumnoGradoUpsertRequest request,
        CancellationToken cancellationToken)
    {
        var data = await _service.UpsertAsync(request, cancellationToken).ConfigureAwait(false);
        return Ok(data);
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Eliminar(int id, CancellationToken cancellationToken)
    {
        if (id < 1)
        {
            return BadRequest(new { error = "Id inválido" });
        }

        await _service.EliminarAsync((uint)id, cancellationToken).ConfigureAwait(false);
        return NoContent();
    }
}
