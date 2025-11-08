import React from 'react';

interface InfoModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
            <div className="relative bg-white rounded-lg shadow-2xl max-w-2xl w-full p-6 sm:p-8 flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <h2 id="info-modal-title" className="flex-shrink-0 text-2xl font-bold text-gray-800 mb-1">Peraturan Lisensi</h2>
                <p className="mb-3">Dengan membeli Anda setuju untuk mematuhi ketentuan lisensi berikut:</p>
                <div className="flex-grow overflow-y-auto space-y-4 text-gray-600 pr-4">
                    <div>
                        <h3 className="font-semibold text-lg text-gray-700 mb-1">1. Hak Penggunaan</h3>
                        <p>Lisensi ini bersifat Personal Use Only (hanya untuk penggunaan pribadi). Anda berhak mengakses, menggunakan, dan menyimpan produk digital ini untuk kebutuhan pribadi.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-gray-700 mb-1">2. Larangan</h3>
                        <p>Tidak boleh dijual kembali, didistribusikan ulang, atau dibagikan secara gratis maupun berbayar. Tidak boleh dimodifikasi lalu dijual kembali dalam bentuk apa pun.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-gray-700 mb-1">3. Pelanggaran</h3>
                        <p>Jika ditemukan pelanggaran terhadap aturan lisensi ini, akses Anda dapat dicabut tanpa pengembalian dana.</p>
                    </div>
                    <div>
                        <p className="mb-1 mt-9">Admin</p>
                        <p>ProdukDigital.Net</p>
                    </div>
                </div>

                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500" 
                    aria-label="Close information modal" 
                    title="Close">
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default InfoModal;