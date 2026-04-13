using CalificacionesApi.Models;
using CalificacionesApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CalificacionesApi.Controllers;

[Authorize]
[ApiController]
[Route("api/calificaciones")]
public sealed class CalificacionesController : ControllerBase
{
    private readonly ICalificacionService _calificaciones;

    public CalificacionesController(ICalificacionService calificaciones)
    {
        _calificaciones = calificaciones;
    }

    [HttpGet("reticula")]
    [ProducesResponseType(typeof(IReadOnlyList<ReticulaFilaDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<ReticulaFilaDto>>> GetReticula(
        [FromQuery] string idAlumno,
        [FromQuery] int mes,
        CancellationToken cancellationToken)
    {
        var data = await _calificaciones
            .GetReticulaAsync(idAlumno, mes, cancellationToken)
            .ConfigureAwait(false);
        return Ok(data);
    }

    [HttpPut]
    [HttpPost]
    [ProducesResponseType(typeof(UpsertCalificacionResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<UpsertCalificacionResponse>> Upsert(
        [FromBody] UpsertCalificacionRequest request,
        CancellationToken cancellationToken)
    {
        var data = await _calificaciones
            .UpsertAsync(request, cancellationToken)
            .ConfigureAwait(false);
        return Ok(data);
    }
}
