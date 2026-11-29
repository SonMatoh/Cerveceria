import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import VetadoService from '../services/VetadoService.js';

export function Vetados() {
  const [vetados, setVetados] = useState([]);
  const [nombre, setNombre] = useState('');
  const [motivo, setMotivo] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [claveArchivo, setClaveArchivo] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarVetados();
  }, []);

  const cargarVetados = async () => {
    setCargando(true);
    setError('');
    try {
      const data = await VetadoService.listar();
      setVetados(data);
    } catch (err) {
      setError(
        err.response?.data?.error || 'No se pudo cargar la lista de vetados.'
      );
    } finally {
      setCargando(false);
    }
  };

  const manejarArchivo = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (archivo.size > 1.5 * 1024 * 1024) {
      setError('La imagen es muy pesada (máximo 1.5 MB). Usa una más liviana o pega una URL.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFotoUrl(reader.result);
      setError('');
    };
    reader.readAsDataURL(archivo);
  };

  const agregarVetado = async (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !motivo.trim()) {
      setError('El nombre/alias y el motivo del veto son obligatorios.');
      return;
    }

    setGuardando(true);
    try {
      await VetadoService.crear({
        nombre: nombre.trim(),
        motivo: motivo.trim(),
        foto: fotoUrl.trim(),
      });
      setNombre('');
      setMotivo('');
      setFotoUrl('');
      setClaveArchivo((prev) => prev + 1);
      await cargarVetados();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar el veto.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarVetado = async (id) => {
    setError('');
    try {
      await VetadoService.eliminar(id);
      await cargarVetados();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al levantar el veto.');
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">🚫 Registro de Clientes Vetados</h1>
          <p className="text-secondary small mb-0">
            Acceso exclusivo de Administración — Guardado en base de datos
          </p>
        </div>
        <Link to="/admin" className="btn btn-outline-secondary btn-sm">
          ← Volver al Panel Admin
        </Link>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={agregarVetado} className="card border-0 shadow-sm p-4">
            <h2 className="h5 mb-3">Agregar cliente vetado</h2>

            <div className="mb-3">
              <label className="form-label">Nombre o Alias</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ej: Juan 'El Rompevasos'"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Foto (URL)</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://i.ibb.co/..."
                value={fotoUrl.startsWith('data:') ? '' : fotoUrl}
                onChange={(e) => setFotoUrl(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">O subir foto desde el equipo</label>
              <input
                key={claveArchivo}
                type="file"
                accept="image/*"
                className="form-control"
                onChange={manejarArchivo}
              />
            </div>

            {fotoUrl && (
              <div className="mb-3 bg-light border rounded p-2 d-flex align-items-center justify-content-center" style={{ height: '170px' }}>
                <img
                  src={fotoUrl}
                  alt="Vista previa"
                  style={{
                    maxHeight: '100%',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    borderRadius: '6px',
                  }}
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label">Motivo / Descripción</label>
              <textarea
                rows="3"
                className="form-control"
                placeholder="Describe el incidente..."
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-danger w-100"
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : 'Registrar veto'}
            </button>
          </form>
        </div>

        <div className="col-lg-8">
          {cargando ? (
            <div className="card border-0 shadow-sm p-5 text-center text-secondary">
              Cargando registros...
            </div>
          ) : vetados.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center text-secondary">
              No hay clientes vetados registrados por el momento.
            </div>
          ) : (
            <div className="row g-3">
              {vetados.map((v) => (
                <div key={v.id} className="col-md-6">
                  <div className="card h-100 border-0 shadow-sm">
                    <div
                      className="bg-light d-flex align-items-center justify-content-center p-2 border-bottom"
                      style={{ height: '280px' }}
                    >
                      <img
                        src={v.foto}
                        alt={v.nombre}
                        style={{
                          maxHeight: '100%',
                          maxWidth: '100%',
                          objectFit: 'contain',
                          borderRadius: '6px',
                        }}
                      />
                    </div>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h6 fw-bold mb-0">{v.nombre}</h3>
                        <span className="badge text-bg-danger">Vetado</span>
                      </div>
                      <p className="small text-secondary mb-2">{v.motivo}</p>
                      <div className="small text-muted">
                        Registrado: {v.fecha}
                      </div>
                    </div>
                    <div className="card-footer bg-white border-0 pt-0">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm w-100"
                        onClick={() => eliminarVetado(v.id)}
                      >
                        Levantar veto
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Vetados;