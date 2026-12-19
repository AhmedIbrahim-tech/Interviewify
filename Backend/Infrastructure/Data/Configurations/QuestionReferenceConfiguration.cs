using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public sealed class QuestionReferenceConfiguration : IEntityTypeConfiguration<QuestionReference>
{
    public void Configure(EntityTypeBuilder<QuestionReference> builder)
    {
        builder.ToTable("QuestionReferences");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).UseIdentityColumn();
        builder.Property(e => e.QuestionId).IsRequired();
        builder.Property(e => e.Title).HasMaxLength(300).IsRequired();
        builder.Property(e => e.Url).HasMaxLength(1000).IsRequired();
        builder.Property(e => e.DisplayOrder).IsRequired().HasDefaultValue(0);
        builder.Property(e => e.CreatedAt).IsRequired().HasDefaultValueSql("GETUTCDATE()");
        builder.HasIndex(e => new { e.QuestionId, e.DisplayOrder });
        builder.HasOne(e => e.Question)
            .WithMany(q => q.References)
            .HasForeignKey(e => e.QuestionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
