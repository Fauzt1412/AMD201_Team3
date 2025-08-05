using System;
using System.Threading.Tasks;
using StackExchange.Redis;

namespace ShortenURLService.Services
{
    //This defines a contract (interface) for Redis
    public interface IRedisCacheService
    {
        Task CacheUrlAsync(string shortCode, string originalUrl);
        Task<string> GetCachedUrlAsync(string shortCode);
    }

    public class RedisCacheService : IRedisCacheService
    {
        private readonly IDatabase _cache;

        public RedisCacheService(IConnectionMultiplexer redis)
        {
            _cache = redis.GetDatabase();
        }

        public async Task CacheUrlAsync(string shortCode, string originalUrl)
        {
            await _cache.StringSetAsync(shortCode, originalUrl, TimeSpan.FromHours(1));
        }

        public async Task<string> GetCachedUrlAsync(string shortCode)
        {
            return await _cache.StringGetAsync(shortCode);
        }
    }
}