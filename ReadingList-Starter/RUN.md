# Reading List – how to run

Requirements: Windows, .NET 10 SDK, SQL Server Express LocalDB, Node.js with npm.

Open two terminals in the folder that contains `ReadingList.slnx`.

| Terminal | Command | Address |
| --- | --- | --- |
| 1: C# API | `dotnet run --project ReadingList.Api` | http://localhost:5050/api/books |
| 2: React client | `cd ReadingList.Client`, then `npm install` (first run only), then `npm run dev -- --host localhost --port 5051 --strictPort` | http://localhost:5051 |

Start the API first and leave both running. The API creates the `ReadingListClass` LocalDB database on first run.
I use Claude to help with the assignment.

I was getting an API error where it couldn't reach port 5050 so I asked it. "Why is it unable to reach Port 5050 and what could be some solutions to fix this?"

THINGS I PERSONALLY VERIFIED:
I ran curl tests to very every status code.
I made sure that there were no errors on the site and that you could add, delete, and modify a book. 