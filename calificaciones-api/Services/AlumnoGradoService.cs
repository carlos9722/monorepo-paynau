using CalificacionesApi.Models;
using CalificacionesApi.Repositories;

namespace CalificacionesApi.Services;

public sealed class AlumnoGradoService : IAlumnoGradoService
{
    private readonly IAlumnoGradoRepository _repository;

    public AlumnoGradoService(IAlumnoGradoRepository repository)
    {
        _repository = repository;
    }

    public async Task<CatalogosAlumnoGradoResponse> GetCatalogosAsync(
        CancellationToken cancellationToken = default)
    {
        var gradosTask = _repository.ListarGradosAsync(cancellationToken);
        var alumnosTask = _repository.ListarAlumnosActivosAsync(cancellationToken);
        await Task.WhenAll(gradosTask, alumnosTask).ConfigureAwait(false);
        return new CatalogosAlumnoGradoResponse
        {
            Grados = await gradosTask.ConfigureAwait(false),
            AlumnosActivos = await alumnosTask.ConfigureAwait(false)
        };
    }

    public Task<IReadOnlyList<AlumnoGradoListItemDto>> ListarAsync(
        CancellationToken cancellationToken = default)
    {
        return _repository.ListarInscripcionesAsync(cancellationToken);
    }

    public async Task<AlumnoGradoListItemDto> UpsertAsync(
        AlumnoGradoUpsertRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.IdAlumno))
        {
            throw new ArgumentException("IdAlumno es obligatorio", nameof(request));
        }

        if (request.IdGrado < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(request), "IdGrado inválido");
        }

        var row = await _repository
            .UpsertAsync(request.IdAlumno.Trim(), request.IdGrado, request.Activo, cancellationToken)
            .ConfigureAwait(false);

        if (row is null)
        {
            throw new InvalidOperationException("No se pudo guardar la inscripción");
        }

        return row;
    }

    public Task EliminarAsync(uint id, CancellationToken cancellationToken = default)
    {
        if (id < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(id), "Id inválido");
        }

        return _repository.EliminarAsync(id, cancellationToken);
    }
}
