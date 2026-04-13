using CalificacionesApi.Models;

namespace CalificacionesApi.Services;

public interface IAlumnoGradoService
{
    Task<CatalogosAlumnoGradoResponse> GetCatalogosAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AlumnoGradoListItemDto>> ListarAsync(CancellationToken cancellationToken = default);

    Task<AlumnoGradoListItemDto> UpsertAsync(
        AlumnoGradoUpsertRequest request,
        CancellationToken cancellationToken = default);

    Task EliminarAsync(uint id, CancellationToken cancellationToken = default);
}
