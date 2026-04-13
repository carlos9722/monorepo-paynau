using CalificacionesApi.Models;

namespace CalificacionesApi.Services;

public interface ICalificacionService
{
    Task<IReadOnlyList<ReticulaFilaDto>> GetReticulaAsync(
        string idAlumno,
        int mes,
        CancellationToken cancellationToken = default);

    Task<UpsertCalificacionResponse> UpsertAsync(
        UpsertCalificacionRequest request,
        CancellationToken cancellationToken = default);
}
