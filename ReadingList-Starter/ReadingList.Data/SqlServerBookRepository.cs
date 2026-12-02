using Microsoft.EntityFrameworkCore;
using ReadingList.Business;

namespace ReadingList.Data;

public class SqlServerBookRepository(ReadingListContext context) : IBookRepository
{
    public List<Book> GetAll()
    {
        return context.Books.OrderBy(book => book.Id).ToList();
    }

    public Book? GetById(int id)
    {
        return context.Books.SingleOrDefault(book => book.Id == id);
    }

    public Book Add(string title)
    {
        var book = new Book(0, title);
        context.Books.Add(book);
        context.SaveChanges();

        return book;
    }

    public Book? UpdateTitle(int id, string title)
    {
        // Book is a positional record with an init-only Title, so instead of mutating a
        // tracked entity this issues one targeted UPDATE ... WHERE Id = @id.
        // The row keeps its ID and no new row is inserted.
        var rowsChanged = context.Books
            .Where(book => book.Id == id)
            .ExecuteUpdate(setters => setters.SetProperty(book => book.Title, title));

        return rowsChanged == 0 ? null : new Book(id, title);
    }

    public bool Delete(int id)
    {
        // A targeted DELETE ... WHERE Id = @id removes only this book.
        var rowsDeleted = context.Books
            .Where(book => book.Id == id)
            .ExecuteDelete();

        return rowsDeleted > 0;
    }
}
