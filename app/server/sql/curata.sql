-- Dupa exercitiul 5: sterge cele 200 000 de randuri generate. source /sql/curata.sql
DELETE FROM destinatii WHERE id > 6;
SELECT COUNT(*) AS randuri FROM destinatii;
