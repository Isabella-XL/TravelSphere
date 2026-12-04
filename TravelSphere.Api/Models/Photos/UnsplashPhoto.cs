
namespace TravelSphere.Api.Models.Photos;

public class UnsplashPhoto
{
    public string Id { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string? AltDescription { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    public string PhotographerName { get; set; } = string.Empty;

    public string PhotographerUsername { get; set; } = string.Empty;

    public string PhotographerProfileUrl { get; set; } = string.Empty;

    public string PhotoPageUrl { get; set; } = string.Empty;
}
