using Microsoft.Data.SqlClient;

namespace ReadingList.Data;

public static class LocalDatabase
{
    public static string Initialize(string directory)
    {
        var dataFile = Path.Combine(directory, "ReadingListClass.mdf");
        var logFile = Path.Combine(directory, "ReadingListClass_log.ldf");
        var settings = new SqlConnectionStringBuilder
                       {
                           DataSource = @"(localdb)\MSSQLLocalDB",
                           IntegratedSecurity = true,
                           TrustServerCertificate = true,
                           InitialCatalog = "master"
                       };

        // SQL Server must create the files before a connection can attach them.
        if (!File.Exists(dataFile))
        {
            using var master = new SqlConnection(settings.ConnectionString);
            master.Open();
            using var create = master.CreateCommand();
            // CREATE DATABASE requires literal filenames. Escape quotes in the paths.
            create.CommandText = $"""
                                  CREATE DATABASE [ReadingListClass]
                                  ON (NAME = ReadingListClass, FILENAME = N'{dataFile.Replace("'", "''")}')
                                  LOG ON (NAME = ReadingListClass_log, FILENAME = N'{logFile.Replace("'", "''")}')
                                  """;
            create.ExecuteNonQuery();
        }

        settings.InitialCatalog = "ReadingListClass";
        settings.AttachDBFilename = dataFile;
        using var connection = new SqlConnection(settings.ConnectionString);
        connection.Open();
        using var table = connection.CreateCommand();
        table.CommandText = """
                            IF OBJECT_ID(N'dbo.Books', N'U') IS NULL
                                CREATE TABLE dbo.Books (
                                    Id int IDENTITY(1,1) PRIMARY KEY,
                                    Title nvarchar(max) NOT NULL
                                )
                            """;
        table.ExecuteNonQuery();
        return settings.ConnectionString;
    }
}