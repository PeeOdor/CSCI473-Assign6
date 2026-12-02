using Microsoft.EntityFrameworkCore;
using ReadingList.Business;
using ReadingList.Data;

namespace ReadingList.Api;

public static class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        builder.Logging.ClearProviders();

        var connectionString = LocalDatabase.Initialize(builder.Environment.ContentRootPath);
        builder.Services.AddDbContext<ReadingListContext>(options => options.UseSqlServer(connectionString));
        builder.Services.AddScoped<IBookRepository, SqlServerBookRepository>();
        builder.Services.AddScoped<BookService>();
        builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
            policy.WithOrigins("http://localhost:5051").WithMethods("GET", "POST", "PUT", "DELETE").WithHeaders("Content-Type")));

        var app = builder.Build();
        app.UseCors();

        app.MapGet("/api/books", (BookService service) => service.GetAll());

        app.MapGet("/api/books/{id:int}", (int id, BookService service) =>
        {
            var book = service.GetById(id);
            return book is null ? Results.NotFound() : Results.Ok(book);
        });

        app.MapPost("/api/books", (AddBookRequest request, BookService service) =>
        {
            var book = service.Add(request.Title);
            if (book is null)
            {
                return Results.BadRequest("Enter a book title.");
            }
            return Results.Created($"/api/books/{book.Id}", book);
        });

        app.MapPut("/api/books/{id:int}", (int id, UpdateBookRequest request, BookService service) =>
        {
            var result = service.UpdateTitle(id, request.Title);
            return result.Status switch
            {
                BookUpdateStatus.InvalidTitle => Results.BadRequest("Enter a book title."),
                BookUpdateStatus.NotFound => Results.NotFound(),
                _ => Results.Ok(result.Book)
            };
        });

        app.MapDelete("/api/books/{id:int}", (int id, BookService service) =>
        {
            return service.Delete(id) ? Results.NoContent() : Results.NotFound();
        });

        app.Run();
    }
}

public record AddBookRequest(string? Title);

public record UpdateBookRequest(string? Title);
