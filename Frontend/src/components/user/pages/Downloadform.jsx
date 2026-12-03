import { useEffect, useState, useRef, useCallback } from "react";
import { Download, Search } from "lucide-react";
import api from "../api/axios";
import { toast } from "react-toastify";

const LIMIT = 10;

const Downloadform = () => {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loaderRef = useRef(null);
  const observerRef = useRef(null);

  /* ===============================
     FETCH PDFs
  =============================== */
  const fetchPdfs = useCallback(async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);

      const res = await api.get(`/upload?skip=${skip}&limit=${LIMIT}`);

      if (res.data.success) {
        setPdfs((prev) => {
          const ids = new Set(prev.map((p) => p._id));
          const fresh = res.data.pdfs.filter((p) => !ids.has(p._id));
          return [...prev, ...fresh];
        });

        setHasMore(res.data.hasMore);
        setSkip((prev) => prev + LIMIT);
      }
    } catch (err) {
      setError("Error fetching PDFs");
    } finally {
      setLoading(false);
    }
  }, [skip, hasMore, loading]);

  /* ===============================
     INITIAL LOAD
  =============================== */
  useEffect(() => {
    fetchPdfs();
  }, []);

  /* ===============================
     INTERSECTION OBSERVER
  =============================== */
  useEffect(() => {
    if (!loaderRef.current) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPdfs();
        }
      },
      { threshold: 1 }
    );

    observerRef.current.observe(loaderRef.current);

    return () => observerRef.current.disconnect();
  }, [fetchPdfs]);

  /* ===============================
     SEARCH
  =============================== */
  const filteredPdfs = pdfs.filter((pdf) =>
    (pdf.name || "").toLowerCase().includes(search.toLowerCase())
  );

  /* ===============================
     DOWNLOAD
  =============================== */
  const handleDownload = async (id, name) => {
    try {
      setDownloadingId(id);

      const res = await api.get(`/upload/${id}/download`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${name || "file"}.pdf`);

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="flex justify-center w-full">
      <div className="bg-white rounded-lg w-full max-w-[800px] p-4 sm:p-6 mx-3 sm:mx-0">

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-center text-[#593004]">
          Download Forms
        </h1>

        <div className="w-24 sm:w-32 h-0.5 bg-[#FFC107] mx-auto my-2"></div>

        {/* Search */}
        <div className="flex items-center gap-3 mt-6">
          <div className="flex items-center bg-[#FDF8F2] border border-gray-300 rounded-md w-full">
            <Search size={16} color="#bdbdbd" className="ml-3 sm:ml-4" />

            <input
              type="text"
              placeholder="Search by name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-2 py-2 outline-none text-sm bg-transparent"
            />
          </div>
        </div>

        <hr className="my-5 border-gray-200" />

        {/* Forms List */}
        <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1 hide-scrollbar">

          {filteredPdfs.map((pdf) => (
            <div key={pdf._id} className="flex gap-3 items-center">

              {/* File Name */}
              <div className="flex-1 bg-[#FDF8F2] border border-[#593004]/40 rounded-lg px-3 py-2 shadow-sm hover:shadow-md transition">
                <span
                  className="text-sm font-medium text-[#593004] truncate block"
                  title={pdf.name}
                >
                  {pdf.name || "Untitled PDF"}
                </span>
              </div>

              {/* Download Button */}
              <button
                onClick={() => handleDownload(pdf._id, pdf.name)}
                disabled={downloadingId === pdf._id}
                className="flex items-center justify-center w-10 h-10 rounded-md bg-[#593004] border border-[#593004] text-[#FFC107] hover:bg-[#422303] transition shadow-sm hover:shadow-md disabled:opacity-50 cursor-pointer"
              >
                {downloadingId === pdf._id ? (
                  <div className="w-4 h-4 border-2 border-[#FFC107] border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Download size={20} />
                )}
              </button>

            </div>
          ))}

          {/* Loading */}
          {loading && (
            <div className="flex justify-center items-center py-4">
               <div className="w-8 h-8 border-2 border-[#593004] border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* End */}
          {!hasMore && pdfs.length > 0 && (
            <p className="text-center text-xs text-gray-400">
              No more forms
            </p>
          )}

          {/* Observer */}
          <div ref={loaderRef} className="h-2"></div>

          {/* Empty */}
          {!loading && filteredPdfs.length === 0 && (
            <p className="text-gray-500 text-center">No forms found</p>
          )}

          {error && <p className="text-red-500 text-center">{error}</p>}

        </div>
      </div>
    </div>
  );
};

export default Downloadform;