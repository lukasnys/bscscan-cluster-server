CREATE TABLE IF NOT EXISTS user (
    userid BINARY(16) NOT NULL,
    username VARCHAR(32) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password CHAR(60) NOT NULL,
    date_created DATE NOT NULL,
    active BOOLEAN DEFAULT 0,
    PRIMARY KEY (userid)
);

CREATE TABLE IF NOT EXISTS refresh_token (
    userid BINARY(16) NOT NULL,
    token VARCHAR(512) NOT NULL,
    PRIMARY KEY(userid),
    FOREIGN KEY (userid) REFERENCES user(userid)
);

GRANT SELECT, UPDATE, INSERT ON bscscan_cluster_auth.* TO 'bscscan_cluster_auth'@'localhost';
GRANT DELETE ON bscscan_cluster_auth.refresh_token TO 'bscscan_cluster_auth'@'localhost';