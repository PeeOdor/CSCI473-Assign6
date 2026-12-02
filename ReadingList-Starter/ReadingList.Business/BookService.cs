namespace ReadingList.Business;

public class BookService(IBookRepository repository)
{
    public List<Book> GetAll() => repository.GetAll();

    public Book? GetById(int id) => repository.GetById(id);

    public Book? Add(string? title)
    {
        return string.IsNullOrWhiteSpace(title) ? null : repository.Add(title.Trim());
    }

    public BookUpdateResult UpdateTitle(int id, string? title)
    {
        // Check the title first so a rejected edit never reaches the database.
        if (string.IsNullOrWhiteSpace(title))
        {
            return new BookUpdateResult(BookUpdateStatus.InvalidTitle);
        }

        var book = repository.UpdateTitle(id, title.Trim());
        return book is null
            ? new BookUpdateResult(BookUpdateStatus.NotFound)
            : new BookUpdateResult(BookUpdateStatus.Updated, book);
    }

    public bool Delete(int id) => repository.Delete(id);
}
