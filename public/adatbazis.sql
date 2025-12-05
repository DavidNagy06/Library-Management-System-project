Use master;
Go

ALTER DATABASE OnlineKonyvtar SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE IF EXISTS OnlineKonyvtar;
GO

CREATE DATABASE OnlineKonyvtar;
GO

USE OnlineKonyvtar;
GO

CREATE TABLE Felhasznalo (
	FID INT PRIMARY KEY IDENTITY(1,1),
	Nev VARCHAR(30) NOT NULL,
	Email VARCHAR(100) UNIQUE NOT NULL,
	Jelszo VARCHAR(255) NOT NULL,
	RegisztracioDatuma DATETIME DEFAULT GETDATE()
);

CREATE TABLE Konyv (
	KID INT PRIMARY KEY IDENTITY(1,1),
	Cim VARCHAR(30),
	Szerzo VARCHAR(30),
	KiadasiEv DATE,
	Osszefoglalo TEXT,
	Boritokep VARCHAR(255),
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

INSERT INTO Felhasznalo(Nev, Email, Jelszo) VALUES
('Kovacs Janos', 'kovacs.janos@email.com', 'jelszo'),
('Nagy Eva', 'nagy.eva@email.com', '1234'),
('Toth Gabor', 'toth.gabor@email.com', 'kutyamacska'),
('Szabo Anna', 'szabo.anna@email.com', 'OrbanViktorAKiraly'),
('Horvath Peter', 'horvath.peter@email.com', 'zambojimmy');
GO

