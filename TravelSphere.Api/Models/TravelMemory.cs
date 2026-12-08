
namespace TravelSphere.Api.Models;

public class TravelMemory
{
    public int Id { get; set; }

    public string PlaceName { get; set; } = string.Empty;

    public double Latitude { get; set; }

    public double Longitude { get; set; }

    public string MemoryText { get; set; } = string.Empty;

    public string? PhotoPath { get; set; }
}
