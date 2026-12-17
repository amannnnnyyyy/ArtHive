import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthModal } from "./components/AuthModal";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { AuthorProfilePage, AuthorsPage } from "./pages/AuthorsPage";
import { CollectionDetailPage, CollectionsPage } from "./pages/CollectionsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { ShelfPage } from "./pages/ShelfPage";
import { StudioPage } from "./pages/StudioPage";
import { WorkDetailPage } from "./pages/WorkDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#231B15]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/works/:slug" element={<WorkDetailPage />} />
              <Route path="/authors" element={<AuthorsPage />} />
              <Route path="/authors/:handle" element={<AuthorProfilePage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/collections/:slug" element={<CollectionDetailPage />} />
              <Route path="/studio" element={<StudioPage />} />
              <Route path="/studio/:id" element={<StudioPage />} />
              <Route path="/shelf" element={<ShelfPage />} />
            </Routes>
          </main>
          <Footer />
          <AuthModal />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
