
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using TravelSphere.Api.Options;

namespace TravelSphere.Api.Services;

public class OpenAIService
{
    private readonly HttpClient _httpClient;
    private readonly OpenAIOptions _options;

    public OpenAIService(
        HttpClient httpClient,
        IOptions<OpenAIOptions> options)
    {
        _httpClient = httpClient;
        _options = options.Value;
    }

    public async Task<string> GenerateInsightsAsync(
        string destination,
        CancellationToken cancellationToken = default)
    {
        var requestBody = new
        {
            model = _options.Model,
            instructions = "You are a travel information assistant. " +
                "Provide accurate, concise destination information. " +
                "Do not invent facts. If uncertain, say so. " +
                "Return plain text with an overview, highlights, " +
                "cultural facts, and exploration tips.",
            input = $"Provide travel insights about {destination}.",
            max_output_tokens = 500
        };

        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            "responses");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                _options.ApiKey);

        request.Content = JsonContent.Create(requestBody);

        using var response = await _httpClient.SendAsync(
            request,
            cancellationToken);

       // response.EnsureSuccessStatusCode();
       if (!response.IsSuccessStatusCode)
{
    var errorBody = await response.Content.ReadAsStringAsync(
        cancellationToken);

    throw new HttpRequestException(
        $"OpenAI returned {(int)response.StatusCode}: {errorBody}");
}


        using var document = await JsonDocument.ParseAsync(
            await response.Content.ReadAsStreamAsync(cancellationToken),
            cancellationToken: cancellationToken);

        var output = document.RootElement
            .GetProperty("output");

        foreach (var item in output.EnumerateArray())
        {
            if (item.TryGetProperty("type", out var type) &&
                type.GetString() == "message" &&
                item.TryGetProperty("content", out var content))
            {
                foreach (var part in content.EnumerateArray())
                {
                    if (part.TryGetProperty("type", out var partType) &&
                        partType.GetString() == "output_text" &&
                        part.TryGetProperty("text", out var text))
                    {
                        return text.GetString() ?? string.Empty;
                    }
                }
            }
        }

        return "No destination insights were generated.";
    }
}
