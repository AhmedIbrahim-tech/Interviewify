using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public sealed class QuestionExampleConfiguration : IEntityTypeConfiguration<QuestionExample>
{
    public void Configure(EntityTypeBuilder<QuestionExample> builder)
    {
        builder.ToTable("QuestionExamples");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).UseIdentityColumn();
        builder.Property(e => e.QuestionId).IsRequired();
        builder.Property(e => e.Title).HasMaxLength(500).IsRequired();
        builder.Property(e => e.Explanation).HasMaxLength(8000).IsRequired();
        builder.Property(e => e.Code).HasMaxLength(10000).IsRequired(false);
        builder.Property(e => e.Language).HasMaxLength(40).IsRequired(false);
        builder.Property(e => e.Type).IsRequired().HasDefaultValue(QuestionExampleType.PracticalExample);
        builder.Property(e => e.DisplayOrder).IsRequired().HasDefaultValue(0);
        builder.Property(e => e.CreatedAt).IsRequired().HasDefaultValueSql("GETUTCDATE()");
        builder.HasIndex(e => new { e.QuestionId, e.DisplayOrder });
        builder.HasOne(e => e.Question)
            .WithMany(q => q.Examples)
            .HasForeignKey(e => e.QuestionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
