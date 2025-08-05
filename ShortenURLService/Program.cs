using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using ShortenURLService.Data;
using ShortenURLService.Services;
using StackExchange.Redis;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace ShortenURLService
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddDbContext<ShortenURLServiceContext>(options =>
              options.UseSqlServer(builder.Configuration.GetConnectionString("ShortenURLServiceContext")
                        ?? throw new InvalidOperationException("Connection string 'ShortenURLServiceContext' not found.")));

            // CLEAN REDIS CONFIGURATION FROM APPSETTINGS
            var redisHost = builder.Configuration["Redis:Host"];
            var redisPort = builder.Configuration["Redis:Port"];
            var redisPassword = builder.Configuration["Redis:Password"];
            var redisUseSsl = bool.Parse(builder.Configuration["Redis:UseSsl"] ?? "false");
            var connectTimeout = int.Parse(builder.Configuration["Redis:ConnectTimeout"] ?? "10000");
            var syncTimeout = int.Parse(builder.Configuration["Redis:SyncTimeout"] ?? "10000");

            var redisOptions = new ConfigurationOptions
            {
                EndPoints = { $"{redisHost}:{redisPort}" },
                Password = redisPassword,
                Ssl = redisUseSsl,
                ConnectTimeout = connectTimeout,
                SyncTimeout = syncTimeout,
                AbortOnConnectFail = false
            };

            if (redisUseSsl)
            {
                redisOptions.SslProtocols = System.Security.Authentication.SslProtocols.Tls12;
            }

            // Add JWT Authentication
            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
             .AddJwtBearer(options =>
             {
                 options.TokenValidationParameters = new TokenValidationParameters
                 {
                     ValidateIssuer = true,
                     ValidateAudience = true,
                     ValidIssuer = builder.Configuration["JWT:Issuer"],
                     ValidAudience = builder.Configuration["JWT:Audience"],
                     IssuerSigningKey = new SymmetricSecurityKey(
                         Encoding.UTF8.GetBytes(builder.Configuration["JWT:Key"]))
                 };
             });

            // Add CORS policy
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll", policy =>
                {
                    policy.AllowAnyOrigin()
                          .AllowAnyMethod()
                          .AllowAnyHeader();
                });
            });

            // Add services to the container.
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            // Configure Redis with proper error handling
            try
            {
                logger.LogInformation($"🔗 Connecting to Redis: {redisHost}:{redisPort}");
                var multiplexer = await ConnectionMultiplexer.ConnectAsync(redisOptions);
                builder.Services.AddSingleton<IConnectionMultiplexer>(multiplexer);
                builder.Services.AddSingleton<IRedisCacheService, RedisCacheService>();
                logger.LogInformation("✅ Redis connected successfully!");
            }
            catch (Exception ex)
            {
                logger.LogError($"❌ Redis connection failed: {ex.Message}");
                logger.LogWarning("⚠️  Application will continue without Redis caching");

                // Add memory cache fallback
                builder.Services.AddMemoryCache();
                builder.Services.AddSingleton<IRedisCacheService>();
            }

            builder.Services.AddHttpClient();
            builder.Services.AddScoped<GenerateShortenURL>();

            var app = builder.Build();

            // Auto-migrate database on startup
            using (var scope = app.Services.CreateScope())
            {
                try
                {
                    var context = scope.ServiceProvider.GetRequiredService<ShortenURLServiceContext>();
                    await context.Database.MigrateAsync();
                    logger.LogInformation("✅ Database migration completed successfully!");
                }
                catch (Exception ex)
                {
                    logger.LogError($"❌ Database migration failed: {ex.Message}");
                }
            }
            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseHttpsRedirection();
            app.UseCors("AllowAll");
            app.UseAuthentication();
            app.UseAuthorization();
            app.MapControllers();

            await app.RunAsync();
        }
    }
}
