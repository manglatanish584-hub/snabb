
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";

// lazy load pages for faster initial load 
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));

// beautiful loading fallback
const Loader = () => (
  <div className="flex items-centre justify-centre h-[70vh]">
    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
  </div>
)


function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main className="min-h-screen bg-gray-50 dark:bg-grey-900">
        <Suspense fallback={<Loader />}>
           <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />

              {/* unknown route -> redirect home */}
              <Route path="*" elemnt={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </BrowserRouter>
  );
}

export default App;
