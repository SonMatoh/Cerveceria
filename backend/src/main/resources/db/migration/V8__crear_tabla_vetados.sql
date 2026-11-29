CREATE TABLE IF NOT EXISTS vetados (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    motivo TEXT NOT NULL,
    foto TEXT,
    fecha DATE
);