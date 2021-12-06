CREATE TABLE IF NOT EXISTS token (
    token_address VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    symbol VARCHAR(100) NOT NULL,
    decimals TINYINT NOT NULL,
    date_added DATE NOT NULL,
    logo VARCHAR(128),
    visits INT NOT NULL DEFAULT 0,
    featured BOOLEAN NOT NULL DEFAULT 0,
    chain CHAR(16) NOT NULL DEFAULT 'bsc',
    PRIMARY KEY(token_address)
);

CREATE TAholder_addressBLE IF NOT EXISTS holder (
    token_address VARCHAR(100) NOT NULL,
    id SMALLINT NOT NULL,
    name VARCHAR(100),
    is_contract BOOLEAN NOT NULL DEFAULT 0,
    quantity REAL NOT NULL, 
    percentage REAL NOT NULL,
    holder_address VARCHAR(100) NOT NULL,
    PRIMARY KEY (token_address, id),
    FOREIGN KEY (token_address) REFERENCES token(token_address)
);

CREATE TABLE IF NOT EXISTS link (
    token_address VARCHAR(100) NOT NULL,
    source INT NOT NULL,
    target INT NOT NULL,
    outgoing FLOAT NOT NULL DEFAULT 0,
    incoming FLOAT NOT NULL DEFAULT 0,
    PRIMARY KEY (token_address, source, target),
    FOREIGN KEY (token_address) REFERENCES token(token_address)
);

GRANT SELECT, UPDATE, INSERT, DELETE ON bscscan_cluster.* TO 'bscscan_cluster'@'localhost'