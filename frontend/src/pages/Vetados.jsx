import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'vetadosTaberna';

export function Vetados() {
  const [vetados, setVetados] = useState([]);
  const [nombre, setNombre] = useState('');
  const [motivo, setMotivo] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const guardados = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(guardados)) {
        setVetados(guardados);
      }
    } catch {
      setVetados([]);
    }
  }, []);

  const guardarLista = (nuevaLista) => {
    setVetados(nuevaLista);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevaLista));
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

  const agregarVetado = (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !motivo.trim()) {
      setError('El nombre/alias y el motivo del veto son obligatorios.');
      return;
    }

    const nuevo = {
      id: Date.now(),
      nombre: nombre.trim(),
      motivo: motivo.trim(),
      foto: fotoUrl.trim() || 'https://placehold.co/400x300?text=Sin+Foto',
      fecha: new Date().toLocaleDateString('es-CL'),
    };

    guardarLista([nuevo, ...vetados]);
    setNombre('');
    setMotivo('');
    setFotoUrl('');
  };

  const eliminarVetado = (id) => {
    const actualizada = vetados.filter((v) => v.id !== id);
    guardarLista(actualizada);
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">🚫 Registro de Clientes Vetados</h1>
          <p className="text-secondary small mb-0">
            Acceso exclusivo de Administración — Derecho de admisión del local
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
                type="file"
                accept="image/*"
                className="form-control"
                onChange={manejarArchivo}
              />
            </div>

            {fotoUrl && (
              <div className="mb-3 text-center">
                <img
                  src={fotoUrl}
                  alt="Vista previa"
                  className="img-fluid rounded border"
                  style={{ maxHeight: '160px', objectFit: 'cover' }}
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

            <button type="submit" className="btn btn-danger w-100">
              Registrar veto
            </button>
          </form>
        </div>

        <div className="col-lg-8">
          {vetados.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center text-secondary">
              No hay clientes vetados registrados por el momento.
            </div>
          ) : (
            <div className="row g-3">
              {vetados.map((v) => (
                <div key={v.id} className="col-md-6">
                  <div className="card h-100 border-0 shadow-sm">
                    <img
                      src={v.foto}
                      alt={v.nombre}
                      className="card-img-top"
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h6 fw-bold mb-0">{v.nombre}</h3>
                        <span className="badge text-bg-danger">Vetado</span>
                      </div>
                      <p className="small text-secondary mb-2">{v.motivo}</p>
                      <div className="small text-muted">Registrado: {v.fecha}</div>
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