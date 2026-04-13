using CalificacionesApi.Models;

namespace CalificacionesApi.Repositories;

public interface ICalificacionRepository
{
    Task<IReadOnlyList<ReticulaFilaDto>> GetReticulaAsync(
        string idAlumno,
        int mes,
        CancellationToken cancellationToken = default);

    Task<UpsertCalificacionResponse?> UpsertAsync(
        string idAlumno,
        uint idMateria,
        int mes,
        decimal calificacion,
        CancellationToken cancellationToken = default);
}
