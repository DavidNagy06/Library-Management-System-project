USE master;
GO

ALTER DATABASE OnlineKonyvtar SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE IF EXISTS OnlineKonyvtar;
GO

DROP LOGIN IF EXISTS webprog1;
GO
CREATE LOGIN webprog1 WITH PASSWORD = 'asd1234';
GO

CREATE DATABASE OnlineKonyvtar;
GO

USE OnlineKonyvtar;
GO
DROP USER IF EXISTS webprog;
GO
CREATE USER webprog1 FOR LOGIN webprog1;
ALTER ROLE db_owner ADD MEMBER webprog1;
GO

DROP TABLE IF EXISTS Kolcsonzes;
DROP TABLE IF EXISTS Konyv;
DROP TABLE IF EXISTS Felhasznalo;

CREATE TABLE Felhasznalo (
	FID INT PRIMARY KEY IDENTITY(1,1),
	Nev VARCHAR(30) NOT NULL,
	Email VARCHAR(100) UNIQUE NOT NULL,
	Jelszo VARCHAR(255) NOT NULL,
	RegisztracioDatuma DATETIME DEFAULT GETDATE()
);

CREATE TABLE Konyv (
	KID INT PRIMARY KEY IDENTITY(1,1),
	ISBN VARCHAR(20) NOT NULL UNIQUE,
	TulajID INT FOREIGN KEY REFERENCES Felhasznalo(FID),
	Cim VARCHAR(30),
	Szerzo VARCHAR(30),
	KiadasiEv INT,
	Osszefoglalo TEXT,
	BoritoKep VARCHAR(255),
	PeldanyokSzama INT DEFAULT 1 CHECK (PeldanyokSzama >= 0),
	LetrehozasDatuma DATETIME DEFAULT GETDATE()
);

CREATE TABLE Kolcsonzes (
	KolcsID INT PRIMARY KEY IDENTITY(1,1),
	FID INT FOREIGN KEY REFERENCES Felhasznalo(FID),
	KID INT FOREIGN KEY REFERENCES Konyv(KID),
	KolcsonzesDatum DATETIME DEFAULT GETDATE(),
    VisszahozasiDatum DATETIME NULL,
	Allapot VARCHAR(20) DEFAULT 'kolcsonozve' CHECK (Allapot IN ('kolcsonozve', 'visszahozva')),
    CONSTRAINT UC_Kolcsonzes_Aktiv UNIQUE (KID, VisszahozasiDatum)
);

INSERT INTO Konyv(ISBN, TulajID, Cim, Szerzo, KiadasiEv, Osszefoglalo, BoritoKep, PeldanyokSzama) VALUES
(1444, 1, 'Harry Potter 3', 'J.K.Rowling', 2015, 'Ez a vilag legjobb konyve', 'HP2.jpg', 5);

INSERT INTO Felhasznalo(Nev, Email, Jelszo) VALUES
('Kovacs Janos', 'kovacs.janos@email.com', '$2b$10$gbe5P.q18CGYiQsDgbf35eJw/o4FOpKzkAyKel9OyL9GsmnlB70mu'),
('Nagy Eva', 'nagy.eva@email.com', '$2b$10$WmgpCcsAp9gMucuMP/ZnKe/fphbrQIb.7hJujcbiAlW.bmcOcQga2'),
('Toth Gabor', 'toth.gabor@email.com', '$2b$10$zrgvBTI0xPdsUmJAyY/F2ue8NoN6VgypezgQkkcMjzvBVO.O/JPn6'),
('Szabo Anna', 'szabo.anna@email.com', '$2b$10$oh886lUfWnU8NSZveVXVquXANO6Ufn2vKX.vd6K0AkWU8FUL3wHnC'),
('Horvath Peter', 'horvath.peter@email.com', '$2b$10$2dp8J9ZMCKz/xilWmsedrOGr64g3kHeOTSnlb97XBc868K3iDTuoC');
GO

