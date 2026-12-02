namespace ReadingList.Business;

public enum BookUpdateStatus
{
    Updated,
    InvalidTitle,
    NotFound
}

public record BookUpdateResult(BookUpdateStatus Status, Book? Book = null);
