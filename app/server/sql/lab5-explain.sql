-- Fisa 5, punctul 6. In clientul MariaDB (npm run db): source /sql/lab5-explain.sql
EXPLAIN SELECT id, oras, tara, zile, vizitat
FROM destinatii WHERE oras = 'Zalau-199943';
