CREATE TABLE IF NOT EXISTS token (
    token_address VARCHAR(100) NOT NULL,
    date_added DATE NOT NULL,
    PRIMARY KEY(token_address)
);

CREATE TABLE IF NOT EXISTS holder (
    token_address VARCHAR(100) NOT NULL,
    id INT NOT NULL,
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
    PRIMARY KEY (token_address, source, target),
    FOREIGN KEY (token_address) REFERENCES token(token_address),
    FOREIGN KEY (source) REFERENCES holder(id),
    FOREIGN KEY (target) REFERENCES holder(id)
);