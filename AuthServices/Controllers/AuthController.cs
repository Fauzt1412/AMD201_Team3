using AuthServices.Models;
using AuthServices.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace AuthServices.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AuthServicesContext _context;
        private readonly IConfiguration _config;
        private readonly ILogger<AuthController> _logger;

        public AuthController(AuthServicesContext context, IConfiguration config, ILogger<AuthController> logger)
        {
            _context = context;
            _config = config;
            _logger = logger;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            try
            {
                _logger.LogInformation($"Registration attempt for username: {dto.Username}");

                // Validate input
                if (string.IsNullOrEmpty(dto.Username) || string.IsNullOrEmpty(dto.Password))
                {
                    return BadRequest(new { message = "Username and password are required" });
                }

                // Check if user already exists
                var existingUser = await _context.User.FirstOrDefaultAsync(u => u.Username == dto.Username);
                if (existingUser != null)
                {
                    return BadRequest(new { message = "Username already exists" });
                }

                if (!string.IsNullOrEmpty(dto.Email))
                {
                    var existingEmail = await _context.User.FirstOrDefaultAsync(u => u.Email == dto.Email);
                    if (existingEmail != null)
                    {
                        return BadRequest(new { message = "Email already exists" });
                    }
                }

                // Hash password
                var passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

                var user = new User 
                { 
                    Username = dto.Username, 
                    Email = dto.Email ?? "",
                    Password = passwordHash,
                    CreatedAt = DateTime.UtcNow
                };

                _context.User.Add(user);
                await _context.SaveChangesAsync();

                var token = GenerateJwtToken(user);

                _logger.LogInformation($"User {dto.Username} registered successfully");
                
                // ✅ Format mà frontend mong đợi
                return Ok(new 
                { 
                    user = new {
                        id = user.Id,
                        username = user.Username,
                        email = user.Email,
                        createdAt = user.CreatedAt
                    },
                    token = token 
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Exception during registration for {dto.Username}");
                return StatusCode(500, new { message = "Internal server error", error = ex.Message });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            try
            {
                _logger.LogInformation($"Login attempt for username: {dto.Username}");

                var user = await _context.User.FirstOrDefaultAsync(u => u.Username == dto.Username);
                if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.Password))
                {
                    _logger.LogWarning($"Invalid login attempt for {dto.Username}");
                    return Unauthorized(new { message = "Invalid login credentials" });
                }

                var token = GenerateJwtToken(user);
                _logger.LogInformation($"User {dto.Username} logged in successfully");
                
                // ✅ Format mà frontend mong đợi
                return Ok(new 
                { 
                    user = new {
                        id = user.Id,
                        username = user.Username,
                        email = user.Email,
                        createdAt = user.CreatedAt
                    },
                    token = token 
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Exception during login for {dto.Username}");
                return StatusCode(500, new { message = "Login failed", error = ex.Message });
            }
        }

        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Username),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(1),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [Authorize]
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            return Ok(new { message = "User logged out successfully" });
        }
    }
}
