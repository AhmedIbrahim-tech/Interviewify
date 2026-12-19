namespace Application.Features.Lookups.DTOs.Responses;

public class LookupResponse
{
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;

    public LookupResponse() { }

    public LookupResponse(string value, string label)
    {
        Value = value;
        Label = label;
    }

    public LookupResponse(int value, string label)
    {
        Value = value.ToString();
        Label = label;
    }
}
