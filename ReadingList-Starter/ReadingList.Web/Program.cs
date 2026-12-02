namespace ReadingList.Web;

public static class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        builder.Logging.ClearProviders();

        var app = builder.Build();
        app.UseDefaultFiles();
        app.UseStaticFiles();
        app.Run();
    }
}
