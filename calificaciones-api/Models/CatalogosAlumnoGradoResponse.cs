namespace CalificacionesApi.Models;

public sealed class CatalogosAlumnoGradoResponse
{
    public IReadOnlyList<GradoCatalogoDto> Grados { get; set; } = [];
    public IReadOnlyList<AlumnoActivoCatalogoDto> AlumnosActivos { get; set; } = [];
}
