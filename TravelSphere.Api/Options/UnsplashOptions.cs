
namespace TravelSphere.Api.Options;

public class UnsplashOptions
{
    public const string SectionName = "Unsplash";

    public string AccessKey { get; set; } = string.Empty;

    public string BaseUrl { get; set; } = "https://api.unsplash.com/";
}
