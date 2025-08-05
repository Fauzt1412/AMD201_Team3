namespace ShortenURLService.Models
{
    public class URL
    {
        public string id { get; set; }
        public string originalURL { get; set; }
        public string shortenedURL { get; set; }
        public string shortCode { get; set; }
        public DateTime createdAt { get; set; }
        public string CustomCode { get; set; }
        public string UserId { get; set; }
    }
}
