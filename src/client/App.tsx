import { Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { Home } from "./pages/Home";
import { Practice } from "./pages/Practice";
import { History } from "./pages/History";
import { Bank } from "./pages/Bank";
import { Result } from "./pages/Result";
import { Exam } from "./pages/Exam";

export function App() {
  return (
    <Routes>
      <Route path="/ujian/:id" element={<Exam />} />
      <Route element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="latihan" element={<Practice />} />
        <Route path="riwayat" element={<History />} />
        <Route path="bank" element={<Bank />} />
        <Route path="hasil/:id" element={<Result />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function NotFound() {
  return (
    <div className="py-16">
      <h1 className="cond text-[28px] font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Alamat ini tidak ada di aplikasi.</p>
    </div>
  );
}
