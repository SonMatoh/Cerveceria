import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Container, Card, Button } from 'react-bootstrap';

import FormField from '../components/molecules/FormField.jsx';
import Input from '../components/atoms/Input.jsx';
import { iniciarSesion } from '../data/Products.js';
import AuthService from '../services/AuthService.js';

const PATRON_CORREO = /^[a-zA-Z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i;

export function Login() {
  const navigate = useNavigate();
  const [errorLogin, setErrorLogin] = useState('');
  const [cargando, setCargando] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (data) => {
    setErrorLogin('');
    setCargando(true);

    try {
      const response = await AuthService.login({
        email: data.email.trim(),
        password: data.password,
      });

      let usuario = null;
      if (response && response.usuario) {
        usuario = response.usuario;
      } else if (response && response.data && response.data.usuario) {
        usuario = response.data.usuario;
      } else if (response && response.email) {
        usuario = response;
      }

      if (!usuario) {
        setErrorLogin('Email o contraseña incorrectos.');
        return;
      }

      const token = response?.token || response?.data?.token;
      if (token) {
        localStorage.setItem('token', token);
      }

      iniciarSesion({
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        fechaNacimiento: usuario.fechaNacimiento || '',
        direccion: usuario.direccion || '',
      });

      if (window.actualizarNavbar) {
        window.actualizarNavbar();
      }

      if (usuario.rol && usuario.rol.toLowerCase() === 'vendedor') {
        navigate('/vendedor');
      } else {
        navigate('/');
      }
    } catch (error) {
      const status = error.response?.status;
      if (status === 401 || status === 400) {
        setErrorLogin(
          error.response?.data?.error || 'Email o contraseña incorrectos.'
        );
      } else {
        setErrorLogin(
          'El servidor está despertando o tardó demasiado. Intenta nuevamente en unos segundos.'
        );
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h1 className="h4 mb-4 text-center">Iniciar sesión</h1>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {errorLogin && (
                  <div className="alert alert-danger py-2" role="alert">
                    {errorLogin}
                  </div>
                )}

                <FormField htmlFor="login-email" label="Email" error={errors.email?.message}>
                  <Input
                    id="login-email"
                    type="email"
                    className={errors.email ? 'is-invalid' : ''}
                    {...register('email', {
                      required:
                        'Correo inválido. Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.',
                      pattern: {
                        value: PATRON_CORREO,
                        message:
                          'Correo inválido. Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.',
                      },
                    })}
                  />
                </FormField>

                <FormField
                  htmlFor="login-pass"
                  label="Contraseña"
                  error={errors.password?.message}
                >
                  <Input
                    id="login-pass"
                    type="password"
                    className={errors.password ? 'is-invalid' : ''}
                    {...register('password', {
                      required: 'La contraseña es obligatoria.',
                      maxLength: {
                        value: 100,
                        message: 'La contraseña no puede exceder 100 caracteres.',
                      },
                    })}
                  />
                </FormField>

                <Button type="submit" variant="primary" className="w-100" disabled={cargando}>
                  {cargando ? 'Conectando...' : 'Entrar'}
                </Button>
              </form>

              <p className="small text-secondary text-center mt-3 mb-0">
                Socios: <strong>cliente@duoc.cl</strong> / <strong>cliente123</strong>
                <br />
                Vendedor: <strong>vendedor@duoc.cl</strong> / <strong>admin123</strong>
                <br />
                Admin: <strong>admin@duoc.cl</strong> / <strong>admin123</strong>
              </p>

              <p className="small text-center text-secondary mt-2 mb-0">
                ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
              </p>
            </Card.Body>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export default Login;