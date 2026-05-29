import React from 'react';
import { X, ShieldAlert, ShieldCheck } from 'lucide-react';

export default function BlockCard({
  isOpen,
  onClose,
  userCards,
  confirmBlockId,
  setConfirmBlockId,
  handleBlockCard,
  confirmUnblockId,
  setConfirmUnblockId,
  handleUnblockCard,
  blockLoadingId
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔒</span>
            <div>
              <h2 className="text-xl font-extrabold text-gray-800">Card Management</h2>
              <p className="text-sm text-gray-500 font-medium">Temporarily or permanently block your cards</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {userCards.slice(0,1).map(card => (
            <div key={card.id} className="border border-gray-200 rounded-2xl p-4 bg-white shadow-sm">
              <div className={`w-full h-44 rounded-xl p-6 text-white flex flex-col justify-between shadow-md bg-gradient-to-r ${card.bg} relative overflow-hidden`}>
                {card.status === 'Blocked' && (
                  <div className="absolute inset-0 bg-white/40 flex items-center justify-center backdrop-blur-[2px]">
                    <span className="border-4 border-red-600 text-red-600 font-black text-3xl px-4 py-2 rounded-lg transform -rotate-12 tracking-widest bg-white/80">BLOCKED</span>
                  </div>
                )}
                <div className="flex justify-between items-start">
                  <span className="font-bold text-lg opacity-90 tracking-wide">{card.type}</span>
                  <span className="font-extrabold italic text-xl">{card.network}</span>
                </div>
                <div>
                  <p className="font-mono text-xl tracking-[0.15em] mb-2">{card.number}</p>
                  <div className="flex justify-between text-sm opacity-80 uppercase font-bold tracking-wider">
                    <span>Valid Thru: {card.expiry}</span>
                    <span>{card.status}</span>
                  </div>
                </div>
              </div>

              {card.status === 'Active' && (
                <div className="mt-4">
                  {confirmBlockId === card.id ? (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-[fadeIn_0.2s_ease-in]">
                      <div className="flex items-center gap-2 text-red-700 font-bold mb-3"><ShieldAlert className="w-5 h-5" /> Are you sure you want to block this card?</div>
                      <div className="flex gap-3">
                        <button onClick={() => handleBlockCard(card.id)} disabled={blockLoadingId===card.id} className="flex-1 bg-red-600 text-white font-bold py-2 rounded-lg hover:bg-red-700 transition">{blockLoadingId===card.id ? 'Processing...' : 'Confirm Block'}</button>
                        <button onClick={() => setConfirmBlockId(null)} className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-50 transition">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmBlockId(card.id)} className="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-red-50 hover:text-red-700 transition border border-transparent hover:border-red-200">
                      Block this Card
                    </button>
                  )}
                </div>
              )}

              {card.status !== 'Active' && (
                <div className="mt-4">
                  {confirmUnblockId === card.id ? (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 animate-[fadeIn_0.2s_ease-in]">
                      <div className="flex items-center gap-2 text-green-700 font-bold mb-3"><ShieldCheck className="w-5 h-5" /> Do you want to unblock this card?</div>
                      <div className="flex gap-3">
                        <button onClick={() => handleUnblockCard(card.id)} disabled={blockLoadingId===card.id} className="flex-1 bg-green-600 text-white font-bold py-2 rounded-lg hover:bg-green-700 transition">{blockLoadingId===card.id ? 'Processing...' : 'Confirm Unblock'}</button>
                        <button onClick={() => setConfirmUnblockId(null)} className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-50 transition">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmUnblockId(card.id)} className="w-full bg-white border border-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-green-50 hover:text-green-700 transition">Unblock this Card</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}