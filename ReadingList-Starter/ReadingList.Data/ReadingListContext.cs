using Microsoft.EntityFrameworkCore;
using ReadingList.Business;

namespace ReadingList.Data;

public class ReadingListContext(DbContextOptions<ReadingListContext> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
}
