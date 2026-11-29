CREATE EXTENSION IF NOT EXISTS pgcrypto;

UPDATE public.usuarios
SET password = crypt('Admin123', gen_salt('bf', 10))
WHERE email = 'admin@duoc.cl';

INSERT INTO public.usuarios (nombre, email, password, rol, fecha_nacimiento)
VALUES (
    'Vendedor Taberna',
    'vendedor@duoc.cl',
    crypt('Vendedor123', gen_salt('bf', 10)),
    'vendedor',
    '1995-05-15'
)
ON CONFLICT (email) DO UPDATE
SET password = EXCLUDED.password,
    rol = 'vendedor';