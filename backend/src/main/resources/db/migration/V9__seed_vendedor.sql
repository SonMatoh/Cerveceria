INSERT INTO public.usuarios (nombre, email, password, rol, fecha_nacimiento)
SELECT 'Vendedor Taberna', 'vendedor@duoc.cl', password, 'vendedor', '1995-05-15'
FROM public.usuarios
WHERE rol = 'admin'
LIMIT 1
ON CONFLICT (email) DO NOTHING;