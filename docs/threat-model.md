# Modelo de amenazas

Fronteras: navegador → API → proceso CPU; API → archivos locales; instalación →
registros de paquetes. Activos: integridad de resultados, disponibilidad, estado
aleatorio independiente y confianza sobre procedencia académica.

| Amenaza | Control actual | Límite o trabajo posterior |
| --- | --- | --- |
| Entradas inválidas/cíclicas | Pydantic/Zod y núcleo validan finitud/DAG. | Calibración de datos queda al equipo. |
| Cuerpo grande | Conteo real y 413. | Proxy/hosting necesita su límite. |
| Agotamiento CPU | 1 proceso + 1 en cola, timeout y cancelación efectiva. | Cupo por instancia, no distribuido. |
| Abuso de tasa | Tabla local acotada y 429. | No es defensa DDoS. |
| Recorrido de rutas | IDs hex del servidor, directorio fijado por operador. | No permitir rutas/symlinks de actores externos en esa carpeta. |
| Corrupción JSON | Validación, bloqueo local y replace atómico. | Sin transacciones entre instancias ni backup automático. |
| XSS/assets manipulados | React escapa texto, geometrías propias. | CSP frontend depende del hosting. |
| Filtración | Errores genéricos, env ignorado, VITE público. | Revisar logs y acceso antes de publicar. |
| Dependencias/CI | Locks, hashes, auditorías y permisos read. | Revisar futuras actualizaciones y CI remoto. |
| Confundir demo/cálculo | is_demo y vista previa identificados; métricas solo de API real. | Datos iniciales siguen siendo sintéticos. |
| RNG compartido | LCG nuevo por ejecución/proceso y replay del flujo. | LCG no criptográfico ni prueba de independencia. |

Evaluación cualitativa para uso local, sin certificación de producción. No hay
cuentas ni proyectos privados; IDs opacos no sustituyen autorización. Antes de
publicar un servicio multiusuario se necesita una revisión de acceso y recursos.
