namespace API.Routing;

public static class Router
{
    public const string Base = "api";

    public static class Categories
    {
        public const string Controller = Base + "/categories";
        public const string Paged = "paged";
        public const string GetAll = "";
        public const string Id = "{id:int}";
        public const string ToggleStatus = "{id:int}/toggle-status";
        public const string Examples = "{questionId:int}/examples";
        public const string ExampleById = "{questionId:int}/examples/{exampleId:int}";
        public const string ReorderExamples = "{questionId:int}/examples/reorder";
    }

    public static class SubCategories
    {
        public const string Controller = Base + "/subcategories";
        public const string Paged = "paged";
        public const string ByCategoryId = "by-category/{categoryId:int}";
        public const string Id = "{id:int}";
    }

    public static class Questions
    {
        public const string Controller = Base + "/questions";
        public const string StatusCounts = "status-counts";
        public const string Selection = "selection";
        public const string BulkPublish = "bulk/publish";
        public const string BulkUnpublish = "bulk/unpublish";
        public const string BulkDelete = "bulk/delete";
        public const string BulkLevel = "bulk/level";
        public const string BulkTopic = "bulk/topic";
        public const string BulkMove = "bulk/move";
        public const string ByCategoryId = "by-category/{categoryId:int}";
        public const string BySubCategoryId = "by-subcategory/{subCategoryId:int}";
        public const string Id = "{id:int}";
        public const string ToggleStatus = "{id:int}/toggle-status";
        public const string Examples = "{questionId:int}/examples";
        public const string ExampleById = "{questionId:int}/examples/{exampleId:int}";
        public const string ReorderExamples = "{questionId:int}/examples/reorder";
    }

    public static class Auth
    {
        public const string Controller = Base + "/auth";
        public const string Login = "login";
        public const string Refresh = "refresh";
        public const string Logout = "logout";
    }

    public static class Users
    {
        public const string Controller = Base + "/users";
        public const string Summary = "summary";
        public const string GetAll = "";
        public const string Id = "{id:int}";
        public const string ToggleStatus = "{id:int}/toggle-status";
        public const string Examples = "{questionId:int}/examples";
        public const string ExampleById = "{questionId:int}/examples/{exampleId:int}";
        public const string ReorderExamples = "{questionId:int}/examples/reorder";
    }

    public static class Account
    {
        public const string Controller = Base + "/account";
        public const string Profile = "profile";
        public const string ChangePassword = "change-password";
        public const string Stats = "stats";
    }

    public static class Lookups
    {
        public const string Controller = Base + "/lookups";
        public const string Roles = "roles";
        public const string Categories = "categories";
        public const string SubCategories = "sub-categories";
        public const string Users = "users";
        public const string Statuses = "statuses";
    }

    public static class Uploads
    {
        public const string Controller = Base + "/uploads";
        public const string General = "general";
    }
}
