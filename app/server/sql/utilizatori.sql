-- Lab 6, pasul 3: doar tabela conturilor, fara sa atinga celelalte tabele.
-- In clientul MariaDB (npm run db): source /sql/utilizatori.sql
DROP TABLE IF EXISTS utilizatori;
CREATE TABLE utilizatori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  creat_la DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
SHOW TABLES;
