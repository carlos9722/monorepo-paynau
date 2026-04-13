using System.Data;
using CalificacionesApi.Models;
using Dapper;
using MySqlConnector;

namespace CalificacionesApi.Repositories;

public sealed class CalificacionRepository : ICalificacionRepository
{
    private readonly string _connectionString;

    public CalificacionRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("Default")
            ?? throw new InvalidOperationException(
                "Falta ConnectionStrings:Default en configuración");
    }

    public async Task<IReadOnlyList<ReticulaFilaDto>> GetReticulaAsync(
        string idAlumno,
        int mes,
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.ExecuteAsync(
            new CommandDefinition(
                "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
                cancellationToken: cancellationToken)).ConfigureAwait(false);

        var command = new CommandDefinition(
            "sp_calificaciones_reticula",
            new
            {
                p_id_alumno = idAlumno,
                p_mes = mes
            },
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        var rows = await connection
            .QueryAsync<ReticulaFilaDto>(command)
            .ConfigureAwait(false);

        return rows.AsList();
    }

    public async Task<UpsertCalificacionResponse?> UpsertAsync(
        string idAlumno,
        uint idMateria,
        int mes,
        decimal calificacion,
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.ExecuteAsync(
            new CommandDefinition(
                "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
                cancellationToken: cancellationToken)).ConfigureAwait(false);

        var command = new CommandDefinition(
            "sp_calificaciones_upsert",
            new
            {
                p_id_alumno = idAlumno,
                p_id_materia = idMateria,
                p_mes = mes,
                p_calificacion = calificacion
            },
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        return await connection
            .QuerySingleOrDefaultAsync<UpsertCalificacionResponse>(command)
            .ConfigureAwait(false);
    }
}
