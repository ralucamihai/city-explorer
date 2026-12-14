-- Fisa 6, punctul 1 (randurile 1 si 2). source /sql/lab6-hash.sql
SELECT email, parola_hash, CHAR_LENGTH(parola_hash) AS lungime FROM utilizatori;
