CREATE TABLE IF NOT EXISTS user (
    userid BINARY(16) NOT NULL,
    username VARCHAR(32) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password CHAR(60) NOT NULL,
    date_created DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS refresh_token (
    
);

GRANT SELECT, UPDATE, INSERT ON bscscan_cluster_auth.* TO 'bscscan_cluster_auth'@'localhost'