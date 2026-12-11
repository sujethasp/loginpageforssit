-- Keystone Access Relational Database Schema (SQL Server / T-SQL Reference)

IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.users (
    user_id    INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_users PRIMARY KEY,
    username   NVARCHAR(64)      NOT NULL CONSTRAINT UQ_users_username UNIQUE,
    email      NVARCHAR(255)     NOT NULL CONSTRAINT UQ_users_email UNIQUE,
    password   NVARCHAR(255)     NOT NULL,
    created_at DATETIME2(3)      NOT NULL CONSTRAINT DF_users_created_at DEFAULT SYSUTCDATETIME()
  );
END;
GO

IF OBJECT_ID(N'dbo.sessions', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.sessions (
    session_id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_sessions PRIMARY KEY,
    user_id    INT               NOT NULL CONSTRAINT FK_sessions_users FOREIGN KEY REFERENCES dbo.users(user_id) ON DELETE CASCADE,
    token_hash CHAR(64)          NOT NULL CONSTRAINT UQ_sessions_token_hash UNIQUE,
    created_at DATETIME2(3)      NOT NULL CONSTRAINT DF_sessions_created_at DEFAULT SYSUTCDATETIME(),
    expires_at DATETIME2(3)      NOT NULL
  );

  CREATE INDEX IX_sessions_user_id ON dbo.sessions(user_id);
  CREATE INDEX IX_sessions_expires_at ON dbo.sessions(expires_at);
END;
GO
