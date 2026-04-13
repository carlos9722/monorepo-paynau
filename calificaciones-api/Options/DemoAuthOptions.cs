namespace CalificacionesApi.Options;

public sealed class DemoAuthOptions
{
    public const string SectionName = "Auth";

    public string DemoUser { get; set; } = "demo";
    public string DemoPassword { get; set; } = "demo";
}
