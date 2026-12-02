namespace ReadingList.Business;

public interface IBookRepository
{
    List<Book> GetAll();
    Book? GetById(int id);
    Book Add(string title);

    // Returns the updated book, or null when no book has this ID.
    Book? UpdateTitle(int id, string title);

    // Returns true when a book was removed, or false when no book has this ID.
    bool Delete(int id);
}
