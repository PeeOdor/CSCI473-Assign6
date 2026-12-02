# Reading List – how to run

Requirements: Windows, .NET 10 SDK, SQL Server Express LocalDB, Node.js with npm.

Open two terminals in the folder that contains `ReadingList.slnx`.

| Terminal | Command | Address |
| --- | --- | --- |
| 1: C# API | `dotnet run --project ReadingList.Api` | http://localhost:5050/api/books |
| 2: React client | `cd ReadingList.Client`, then `npm install` (first run only), then `npm run dev -- --host localhost --port 5051 --strictPort` | http://localhost:5051 |

Start the API first and leave both running. The API creates the `ReadingListClass` LocalDB database on first run.
