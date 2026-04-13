using System.Data;
using CalificacionesApi.Models;
using Dapper;
using MySqlConnector;

namespace CalificacionesApi.Repositories;

public sealed class AlumnoGradoRepository : IAlumnoGradoRepository
{
    private readonly string _connectionString;

    public AlumnoGradoRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("Default")
            ?? throw new InvalidOperationException(
                "Falta ConnectionStrings:Default en configuración");
    }

    private static async Task PrepareConnectionAsync(
        MySqlConnection connection,
        CancellationToken cancellationToken)
    {
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.ExecuteAsync(
            new CommandDefinition(
                "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
                cancellationToken: cancellationToken)).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<GradoCatalogoDto>> ListarGradosAsync(
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await PrepareConnectionAsync(connection, cancellationToken).ConfigureAwait(false);
        var rows = await connection
            .QueryAsync<GradoCatalogoDto>(
                new CommandDefinition(
                    "sp_grados_listar",
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
            .ConfigureAwait(false);
        return rows.AsList();
    }

    public async Task<IReadOnlyList<AlumnoActivoCatalogoDto>> ListarAlumnosActivosAsync(
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await PrepareConnectionAsync(connection, cancellationToken).ConfigureAwait(false);
        var rows = await connection
            .QueryAsync<AlumnoActivoCatalogoDto>(
                new CommandDefinition(
                    "sp_alumnos_activos_listar",
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
            .ConfigureAwait(false);
        return rows.AsList();
    }

    public async Task<IReadOnlyList<AlumnoGradoListItemDto>> ListarInscripcionesAsync(
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await PrepareConnectionAsync(connection, cancellationToken).ConfigureAwait(false);
        var rows = await connection
            .QueryAsync<AlumnoGradoListItemDto>(
                new CommandDefinition(
                    "sp_alumno_grado_listar",
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
            .ConfigureAwait(false);
        return rows.AsList();
    }

    public async Task<AlumnoGradoListItemDto?> UpsertAsync(
        string idAlumno,
        uint idGrado,
        bool activo,
        CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await PrepareConnectionAsync(connection, cancellationToken).ConfigureAwait(false);
        return await connection
            .QuerySingleOrDefaultAsync<AlumnoGradoListItemDto>(
                new CommandDefinition(
                    "sp_alumno_grado_upsert",
                    new
                    {
                        p_id_alumno = idAlumno,
                        p_id_grado = idGrado,
                        p_activo = activo ? (byte)1 : (byte)0
                    },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
            .ConfigureAwait(false);
    }

    public async Task EliminarAsync(uint id, CancellationToken cancellationToken = default)
    {
        await using var connection = new MySqlConnection(_connectionString);
        await PrepareConnectionAsync(connection, cancellationToken).ConfigureAwait(false);
        await connection.ExecuteAsync(
            new CommandDefinition(
                "sp_alumno_grado_eliminar",
                new { p_id = id },
                commandType: CommandType.StoredProcedure,
                cancellationToken: cancellationToken)).ConfigureAwait(false);
    }
}
