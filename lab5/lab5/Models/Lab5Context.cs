using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace lab5.Models;

public partial class Lab5Context : DbContext
{
    public Lab5Context()
    {
    }

    public Lab5Context(DbContextOptions<Lab5Context> options)
        : base(options)
    {
    }

    public virtual DbSet<TaiKhoan> TaiKhoans { get; set; }

    

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TaiKhoan>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__TaiKhoan__3214EC0737474AB3");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
