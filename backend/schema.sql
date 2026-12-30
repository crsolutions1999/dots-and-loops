CREATE DATABASE IF NOT EXISTS dotsboxes;
USE dotsboxes;

CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    token         CHAR(64)     NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS games (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    user1_id  INT NOT NULL,
    user2_id  INT NOT NULL,
    status    ENUM('pending', 'accepted', 'in_progress', 'finished') NOT NULL DEFAULT 'pending',
    winner_id INT NULL,
    level     VARCHAR(10) NOT NULL DEFAULT 'hard',
    FOREIGN KEY (user1_id)  REFERENCES users(id),
    FOREIGN KEY (user2_id)  REFERENCES users(id),
    FOREIGN KEY (winner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS moves (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    game_id  INT     NOT NULL,
    user_id  INT     NOT NULL,
    move     CHAR(1) NOT NULL,
    position TINYINT UNSIGNED NOT NULL,
    UNIQUE (game_id, position),
    FOREIGN KEY (game_id) REFERENCES games(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- The computer opponent. An empty password hash means nobody can log in as it.
INSERT IGNORE INTO users (username, password_hash) VALUES ('computer', '');

-- Upgrading from 5x5: line numbers now go up to 179.
ALTER TABLE moves MODIFY position TINYINT UNSIGNED NOT NULL;

-- Upgrading a database made before levels: run this line once.
-- ALTER TABLE games ADD COLUMN level VARCHAR(10) NOT NULL DEFAULT 'hard';
