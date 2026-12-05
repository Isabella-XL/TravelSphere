namespace TravelSphere.Api.Models.Photos;

public class DestinationInsight
{
    public string Destination { get; set; } = string.Empty;

    public string Overview { get; set; } = string.Empty;

    public List<string> Highlights { get; set; } = [];

    public List<string> CulturalFacts { get; set; } = [];

    public List<string> ExplorationTips { get; set; } = [];
}