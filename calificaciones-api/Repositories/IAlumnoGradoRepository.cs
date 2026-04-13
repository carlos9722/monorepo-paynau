using CalificacionesApi.Models;

namespace CalificacionesApi.Repositories;

public interface IAlumnoGradoRepository
{
    Task<IReadOnlyList<GradoCatalogoDto>> ListarGradosAsync(
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AlumnoActivoCatalogoDto>> ListarAlumnosActivosAsync(
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AlumnoGradoListItemDto>> ListarInscripcionesAsync(
        CancellationToken cancellationToken = default);

    Task<AlumnoGradoListItemDto?> UpsertAsync(
        string idAlumno,
        uint idGrado,
        bool activo,
        CancellationToken cancellationToken = default);

    Task EliminarAsync(uint id, CancellationToken cancellationToken = default);
}
