namespace Application.Features.Questions.Validators;

public static class BulkIdsRule
{
    public const int MaxIds = 5000;

    /// <summary>Duplicates are allowed: the handlers process each id once.</summary>
    public static void BulkIds<T>(this IRuleBuilderInitial<T, int[]> rule) =>
        rule.Cascade(CascadeMode.Stop).NotNull().NotEmpty()
            .Must(ids => ids.Length <= MaxIds).WithMessage(Messages.SelectionTooLarge);
}
