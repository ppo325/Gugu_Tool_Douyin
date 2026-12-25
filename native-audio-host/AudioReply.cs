using System.Text.Json.Serialization;

namespace GuguNativeAudio;

// Source-generated JSON keeps the wire protocol intact without retaining
// the runtime's reflection serializer and anonymous-type metadata.
internal sealed class AudioReply
{
    public int Id { get; init; }
    public bool Ok { get; init; }
    public string? Error { get; init; }
    public string? Type { get; init; }
    public string? DeviceId { get; init; }
    public string? DefaultDeviceId { get; init; }
    public bool? Fallback { get; init; }
    public bool? NotSent { get; init; }
    public bool? Pressed { get; init; }
    public int[]? Keys { get; init; }
    public AudioDevice[]? Devices { get; init; }
}

internal sealed class AudioDevice
{
    public string Id { get; init; } = "";
    public string Name { get; init; } = "";
    public bool IsDefault { get; init; }
}

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
[JsonSerializable(typeof(AudioReply))]
internal partial class AudioJsonContext : JsonSerializerContext { }
