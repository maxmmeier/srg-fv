-- migrate:up

-- Links for members who were added by an admin and still have to sign.
-- IF NOT EXISTS because the table was first created by hand.
CREATE TABLE IF NOT EXISTS membership_signature_request (
  id int unsigned NOT NULL,
  tokenHash char(64) NOT NULL,
  expires datetime NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY tokenHash (tokenHash),
  FOREIGN KEY (id) REFERENCES membership (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- migrate:down

DROP TABLE membership_signature_request;
