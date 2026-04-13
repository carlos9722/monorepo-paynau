using CalificacionesApi.Models;
using CalificacionesApi.Repositories;

namespace CalificacionesApi.Services;

public sealed class CalificacionService : ICalificacionService
{
    private const decimal CalificacionMin = 0m;
    private const decimal CalificacionMax = 10m;

    private readonly ICalificacionRepository _repository;

    public CalificacionService(ICalificacionRepository repository)
    {
        _repository = repository;
    }

    public Task<IReadOnlyList<ReticulaFilaDto>> GetReticulaAsync(
        string idAlumno,
        int mes,
        CancellationToken cancellationToken = default)
    {
        ValidarBusqueda(idAlumno, mes);
        return _repository.GetReticulaAsync(idAlumno, mes, cancellationToken);
    }

    public async Task<UpsertCalificacionResponse> UpsertAsync(
        UpsertCalificacionRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidarBusqueda(request.IdAlumno, request.Mes);
        ValidarCalificacion(request.Calificacion);

        if (request.IdMateria < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(request), "IdMateria debe ser mayor que cero");
        }

        var row = await _repository
            .UpsertAsync(
                request.IdAlumno,
                request.IdMateria,
                request.Mes,
                request.Calificacion,
                cancellationToken)
            .ConfigureAwait(false);

        if (row is null)
        {
            throw new InvalidOperationException(
                "No se pudo obtener la fila de calificación tras el guardado");
        }

        return row;
    }

    private static void ValidarBusqueda(string idAlumno, int mes)
    {
        if (string.IsNullOrWhiteSpace(idAlumno))
        {
            throw new ArgumentException("IdAlumno es obligatorio", nameof(idAlumno));
        }

        if (mes is < 1 or > 12)
        {
            throw new ArgumentOutOfRangeException(nameof(mes), "Mes debe estar entre 1 y 12");
        }
    }

    private static void ValidarCalificacion(decimal calificacion)
    {
        if (calificacion < CalificacionMin || calificacion > CalificacionMax)
        {
            throw new ArgumentOutOfRangeException(
                nameof(calificacion),
                $"La calificación debe estar entre {CalificacionMin} y {CalificacionMax}");
        }
    }
}
