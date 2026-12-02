# Reading list

## Run the finished sample

Use Windows with the .NET 10 SDK and SQL Server Express LocalDB. In Visual Studio Installer, LocalDB is available as an individual component. [Microsoft installation instructions](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb)

**Visual Studio:** Open `ReadingList.slnx`, select **Reading List (Web + API)** beside the green Start button, and press **F5**. Both projects start and the reading-list form opens at http://localhost:5051. Use **Shift+F5** to stop both projects.

**Command line:** Open two terminals in the folder containing `ReadingList.slnx`.

| Terminal | Command | What to open |
| --- | --- | --- |
| 1 | `dotnet run --project ReadingList.Api` | http://localhost:5050/api/books shows the books as JSON. |
| 2 | `dotnet run --project ReadingList.Web` | http://localhost:5051 shows the form. |

Leave both commands running. Add a title in the form and refresh the API page to see the same book as JSON. Use Ctrl+C in each terminal to stop.

## Teach it one project at a time

### 1. ReadingList.Business — define a book and one rule

Start with [Book.cs](ReadingList.Business/Book.cs). A book has an ID and a title. Open [IBookRepository.cs](ReadingList.Business/IBookRepository.cs) and read its three operations: get all books, get one by ID, and add a book.

Then open [BookService.cs](ReadingList.Business/BookService.cs). Its constructor accepts an `IBookRepository`. In `Add`, a blank title returns `null` before the repository is called. A title such as `"  Dune  "` reaches the repository as `"Dune"`.

**Class checkpoint:** Build the rules on their own with `dotnet build ReadingList.Business`. This project has zero project references.

### 2. ReadingList.Data — implement the repository

Open [SqlServerBookRepository.cs](ReadingList.Data/SqlServerBookRepository.cs). The repository implements `IBookRepository` and takes a [ReadingListContext](ReadingList.Data/ReadingListContext.cs) in its constructor. Its `Books` property represents the existing SQL Server table.

Read `GetAll` and `GetById` first. Entity Framework Core translates the LINQ expressions so SQL Server orders books by ID or filters for the requested ID. In `Add`, `SaveChanges()` inserts the new book and fills in its database-generated ID.

**Class checkpoint:** Run `dotnet build ReadingList.Data`. Ask students what `SingleOrDefault` returns when the requested ID is missing.

### 3. ReadingList.Api — connect the pieces and try REST

Open `Program.Main` in [Program.cs](ReadingList.Api/Program.cs). Follow the registrations for the database context, repository, and book service. Each request gets its own context. When an endpoint asks for `BookService`, ASP.NET Core supplies the repository, which uses that context.

Start the API with the terminal 1 command above. On first run, [LocalDatabase.cs](ReadingList.Data/LocalDatabase.cs) creates `ReadingList.Api/ReadingListClass.mdf` (data), `ReadingList.Api/ReadingListClass_log.ldf` (transaction log), and the `dbo.Books` table. Later runs open the same database. To inspect it in SQL Server Object Explorer, connect to `(localdb)\MSSQLLocalDB` with Windows authentication and expand **Databases → ReadingListClass → Tables → dbo.Books**. Open http://localhost:5050/api/books. A fresh database returns `[]`.

**Class checkpoint:** From a separate PowerShell terminal, send a book directly to the API:

```powershell
$book = Invoke-RestMethod -Method Post -Uri http://localhost:5050/api/books -ContentType 'application/json' -Body '{"title":"  Dune  "}'
Invoke-RestMethod "http://localhost:5050/api/books/$($book.id)"
```

The second request returns the saved ID and the trimmed title. Try a title containing only spaces to see a 400 response.

| Request | Result |
| --- | --- |
| GET `/api/books` | 200 and a JSON array of books |
| POST `/api/books` with `{"title":"Dune"}` | 201 with the saved book and its URL in the Location header, or 400 for a blank title |
| GET `/api/books/{id}` | 200 with the book, or 404 for an unknown ID |

### 4. ReadingList.Web — add the replaceable page

Open [index.html](ReadingList.Web/wwwroot/index.html). This project has zero project references. Its C# host serves the page. The browser calls the API over HTTP. The API allows requests from the classroom web address, `http://localhost:5051`.

Start the web project with the terminal 2 command above. Open the form, add a title, and follow one click. The browser sends a POST, the API calls `BookService.Add`, and the repository inserts the row. The browser then sends a GET to display the updated list.

**Class checkpoint:** Restart the API and refresh the page. The titles added before the restart are still there. For the agent demonstration, give the agent the Web project and the three endpoints above. It can replace the page while the same API serves the class data.
