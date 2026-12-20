import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useCart } from "./hooks/useCart";
import Guitar from "./components/Guitar";
import Header from "./components/Header";

function App() {
  const { catalog } = useCart();

  return (
    <>
      <ToastContainer role="status" position="top-center" autoClose={2000} />
      <Header />

      <main className="container-xl mt-5">
        <h2 className="text-center">Nuestra Colección</h2>

        <div className="row mt-5">
          {catalog.map((guitar) => (
            <Guitar key={guitar.id} guitar={guitar} />
          ))}
        </div>
      </main>

      <footer className="bg-dark mt-5 py-5">
        <div className="container-xl">
          <p className="text-white text-center fs-4 mt-4 m-md-0">
            GuitarLA - Todos los derechos reservados
          </p>
        </div>
      </footer>
    </>
  );
}

export default App;
