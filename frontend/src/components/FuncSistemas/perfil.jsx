// En perfil.jsx, login.jsx, register.jsx:
import { useAuten } from "./Auten";

// Ejemplo de uso en perfil.jsx:
export default function Perfil() {
  const { user, logout } = useAuten();

  return (
    <div>
      <h2>Bienvenido, {user?.name}</h2>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}