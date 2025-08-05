using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShortenURLService.Data;
using ShortenURLService.Models;
using ShortenURLService.Services;

namespace ShortenURLService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class URLsController : ControllerBase
    {
        private readonly ShortenURLServiceContext _context;
        private readonly IRedisCacheService _redis;

        public URLsController(ShortenURLServiceContext context, IRedisCacheService redis)
        {
            _context = context;
            _redis = redis;
        }

        private const string Characters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

        private async Task<string> GenerateShortCodeAsync()
        {
            var random = new Random();
            string shortCode;
            do
            {
                shortCode = new string(Enumerable.Repeat(Characters, 6)
                    .Select(s => s[random.Next(s.Length)]).ToArray());
            } while (await _context.URL.AnyAsync(u => u.shortCode == shortCode));
            return shortCode;
        }

        public async Task<URL> ShortenUrlAsync(string originalURL, string userId, string? customCode = null)
        {
            if (string.IsNullOrWhiteSpace(originalURL))
                throw new ArgumentException("Original URL is required.");

            var existingUrl = await _context.URL
                .FirstOrDefaultAsync(u => u.originalURL == originalURL && u.UserId == userId);

            if (existingUrl != null)
                return existingUrl;

            string shortCode;

            if (!string.IsNullOrWhiteSpace(customCode))
            {
                if (!IsValidCustomCode(customCode))
                    throw new ArgumentException("Custom code must be 3-20 characters long and contain only letters and numbers.");

                if (await _context.URL.AnyAsync(u => u.CustomCode == customCode))
                    throw new ArgumentException("This custom code is already taken.");

                shortCode = customCode;
            }
            else
            {
                shortCode = await GenerateShortCodeAsync();
            }

            var urlEntity = new URL
            {
                id = Guid.NewGuid().ToString(),
                originalURL = originalURL,
                shortCode = shortCode,
                shortenedURL = $"https://yourdomain.com/redirect/{shortCode}",
                createdAt = DateTime.UtcNow,
                CustomCode = customCode,
                UserId = userId
            };

            _context.URL.Add(urlEntity);
            await _context.SaveChangesAsync();
            return urlEntity;
        }

        private bool IsValidCustomCode(string code)
        {
            if (string.IsNullOrWhiteSpace(code)) return false;
            if (code.Length < 3 || code.Length > 20) return false;
            return code.All(char.IsLetterOrDigit);
        }
        // GET: api/URLs
        [AllowAnonymous]
        [HttpGet]
       
        public async Task<ActionResult<IEnumerable<URL>>> GetURL()
        {
            var urls = await _context.URL
                .OrderByDescending(u => u.createdAt) // ✅ Đúng với DateTime
                .ToListAsync();
            return urls.Count == 0
                ? NotFound(new { message = "No links found." })
                : Ok(urls);
        }
        [HttpGet("user")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<URL>>> GetUserShortenURL()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var urls = await _context.URL
                .Where(u => u.UserId == userId)
                .OrderByDescending(u => u.createdAt) // ✅ Đúng với DateTime
                .ToListAsync();

            return urls.Count == 0
                ? NotFound(new { message = "You haven't created any links yet." })
                : Ok(urls);
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<URL>> PostURL([FromBody] URL url)
        {
            if (url == null || string.IsNullOrWhiteSpace(url.originalURL))
                return BadRequest(new { message = "originalURL is required." });

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            try
            {
                var result = await ShortenUrlAsync(url.originalURL, userId, url.CustomCode);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("custom")]
        [Authorize]
        public async Task<ActionResult> CheckCustomCodeAvailability([FromQuery] string customCode)
        {
            if (string.IsNullOrWhiteSpace(customCode))
                return BadRequest(new { message = "Custom code is required." });

            if (!IsValidCustomCode(customCode))
                return BadRequest(new { message = "Custom code must be 3-20 alphanumeric characters." });

            var exists = await _context.URL.AnyAsync(u => u.CustomCode == customCode);
            if (exists)
                return Conflict(new { message = "This custom code is already taken." });

            return Ok(new { customCode, available = true });
        }

        [HttpGet("redirect/{shortCode}")]
        [AllowAnonymous]
        public async Task<IActionResult> RedirectToOriginalUrl(string shortCode)
        {
            var cachedUrl = await _redis.GetCachedUrlAsync(shortCode);
            if (cachedUrl != null)
                return Redirect(cachedUrl);

            var url = await _context.URL.FirstOrDefaultAsync(u => u.shortCode == shortCode);
            if (url == null) return NotFound();

            await _redis.CacheUrlAsync(shortCode, url.originalURL);
            return Redirect(url.originalURL);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteURL(string id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var url = await _context.URL.FindAsync(id);
            if (url == null || url.UserId != userId)
                return NotFound();

            _context.URL.Remove(url);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private string EnsureHttp(string url)
        {
            if (string.IsNullOrWhiteSpace(url)) return "https://example.com";
            if (!url.StartsWith("http://") && !url.StartsWith("https://"))
                return "https://" + url;
            return url;
        }
    }
}