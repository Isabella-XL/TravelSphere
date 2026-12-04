
using System.Net.Http.Json;
using Microsoft.Extensions.Options;
using TravelSphere.Api.Models.Photos;
using TravelSphere.Api.Options;

namespace TravelSphere.Api.Services;

public class UnsplashPhotoService
{
    private readonly HttpClient _httpClient;
    private readonly UnsplashOptions _options;

    public UnsplashPhotoService(
        HttpClient httpClient,
        IOptions<UnsplashOptions> options)
    {
        _httpClient = httpClient;
        _options = options.Value;
    }

    public async Task<List<UnsplashPhoto>> SearchPhotosAsync(
        string query,
        CancellationToken cancellationToken = default)
    {
        var requestUrl =
            $"search/photos?query={Uri.EscapeDataString(query)}&per_page=12";

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            requestUrl);

        request.Headers.Add(
            "Authorization",
            $"Client-ID {_options.AccessKey}");

        var response = await _httpClient.SendAsync(
            request,
            cancellationToken);

        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<UnsplashSearchResponse>(
            cancellationToken: cancellationToken);

        return result?.Results.Select(photo => new UnsplashPhoto
        {
            Id = photo.Id,
            Description = photo.Description,
            AltDescription = photo.AltDescription,
            ImageUrl = photo.Urls.Regular,
            PhotographerName = photo.User.Name,
            PhotographerUsername = photo.User.Username,
            PhotographerProfileUrl = photo.User.Links.Html,
            PhotoPageUrl = photo.Links.Html
        }).ToList() ?? [];
    }

    private class UnsplashSearchResponse
    {
        public List<UnsplashPhotoResult> Results { get; set; } = [];
    }

    private class UnsplashPhotoResult
    {
        public string Id { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? AltDescription { get; set; }
        public UnsplashPhotoUrls Urls { get; set; } = new();
        public UnsplashPhotoUser User { get; set; } = new();
        public UnsplashPhotoLinks Links { get; set; } = new();
    }

    private class UnsplashPhotoUrls
    {
        public string Regular { get; set; } = string.Empty;
    }

    private class UnsplashPhotoUser
    {
        public string Name { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public UnsplashPhotoUserLinks Links { get; set; } = new();
    }

    private class UnsplashPhotoUserLinks
    {
        public string Html { get; set; } = string.Empty;
    }

    private class UnsplashPhotoLinks
    {
        public string Html { get; set; } = string.Empty;
    }
}
