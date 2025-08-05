using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using AuthServices.Models;

namespace AuthServices.Data
{
    public class AuthServicesContext : DbContext
    {
        public AuthServicesContext (DbContextOptions<AuthServicesContext> options)
            : base(options)
        {
        }

        public DbSet<AuthServices.Models.User> User { get; set; } = default!;
    }
}
