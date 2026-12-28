-- migrate:up

-- The tables as they were before migrations were introduced. IF NOT EXISTS
-- leaves existing databases as they are.

CREATE TABLE IF NOT EXISTS appointment (
  id int unsigned NOT NULL AUTO_INCREMENT,
  timestamp datetime NOT NULL,
  location varchar(50) NOT NULL,
  name varchar(50) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS membership (
  id int unsigned NOT NULL AUTO_INCREMENT,
  lastName varchar(50) NOT NULL,
  firstName varchar(50) NOT NULL,
  email varchar(50) NOT NULL,
  dateOfBirth date NOT NULL,
  street varchar(50) NOT NULL,
  zip varchar(5) NOT NULL,
  city varchar(50) NOT NULL,
  memberSignature text NOT NULL,
  isMemberNotAccountholder tinyint NOT NULL,
  lastNameSepa varchar(50) DEFAULT NULL,
  firstNameSepa varchar(50) DEFAULT NULL,
  streetSepa varchar(50) DEFAULT NULL,
  zipSepa varchar(50) DEFAULT NULL,
  citySepa varchar(50) DEFAULT NULL,
  bank varchar(50) NOT NULL,
  bic varchar(255) NOT NULL,
  iban varchar(255) NOT NULL,
  mandate varchar(50) NOT NULL,
  sepaSignature text NOT NULL,
  created date NOT NULL DEFAULT (curdate()),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS membership_email (
  id int unsigned NOT NULL,
  sent tinyint(1) NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (id) REFERENCES membership (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS membership_confirmation (
  id int unsigned NOT NULL,
  tokenHash char(64) DEFAULT NULL,
  sent tinyint(1) NOT NULL DEFAULT '0',
  expires datetime NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY tokenHash (tokenHash),
  FOREIGN KEY (id) REFERENCES membership (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- migrate:down

-- Empty on purpose: undoing this would delete all members and appointments
