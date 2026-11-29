package Cerveceria.Taberna.controller;

import Cerveceria.Taberna.model.Vetado;
import Cerveceria.Taberna.repository.VetadoRepository;
import Cerveceria.Taberna.util.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/vetados")
@CrossOrigin(origins = "*")
@Tag(name = "Clientes Vetados", description = "Registro privado de derecho de admisión (solo admin)")
public class VetadoController {

    @Autowired
    private VetadoRepository vetadoRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private boolean esAdminAutorizado(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return false;
        }
        String token = authHeader.substring(7).trim();
        return jwtUtil.esTokenValido(token) && "admin".equals(jwtUtil.extraerRol(token));
    }

    @Operation(summary = "Listar clientes vetados", description = "Solo accesible con token JWT de administrador",
        responses = { @ApiResponse(responseCode = "200", description = "Lista de vetados"),
                      @ApiResponse(responseCode = "403", description = "Acceso denegado") })
    @GetMapping
    public ResponseEntity<?> listar(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!esAdminAutorizado(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Acceso restringido solo a administradores"));
        }
        return ResponseEntity.ok(vetadoRepository.findAllByOrderByIdDesc());
    }

    @Operation(summary = "Registrar cliente vetado", description = "Guarda un nuevo cliente vetado en la base de datos",
        responses = { @ApiResponse(responseCode = "201", description = "Vetado registrado"),
                      @ApiResponse(responseCode = "400", description = "Datos inválidos"),
                      @ApiResponse(responseCode = "403", description = "Acceso denegado") })
    @PostMapping
    public ResponseEntity<?> crear(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Vetado datos) {
        if (!esAdminAutorizado(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Acceso restringido solo a administradores"));
        }
        if (datos.getNombre() == null || datos.getNombre().trim().isEmpty()
                || datos.getMotivo() == null || datos.getMotivo().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "El nombre y el motivo son obligatorios"));
        }

        Vetado nuevo = new Vetado();
        nuevo.setNombre(datos.getNombre().trim());
        nuevo.setMotivo(datos.getMotivo().trim());
        nuevo.setFoto(datos.getFoto() != null && !datos.getFoto().trim().isEmpty()
                ? datos.getFoto().trim()
                : "https://placehold.co/400x300?text=Sin+Foto");
        nuevo.setFecha(LocalDate.now());

        return ResponseEntity.status(HttpStatus.CREATED).body(vetadoRepository.save(nuevo));
    }

    @Operation(summary = "Levantar veto", description = "Elimina un registro de cliente vetado por ID",
        responses = { @ApiResponse(responseCode = "200", description = "Veto eliminado"),
                      @ApiResponse(responseCode = "403", description = "Acceso denegado"),
                      @ApiResponse(responseCode = "404", description = "No encontrado") })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        if (!esAdminAutorizado(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Acceso restringido solo a administradores"));
        }
        if (!vetadoRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Registro no encontrado"));
        }
        vetadoRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("mensaje", "Veto levantado correctamente"));
    }
}